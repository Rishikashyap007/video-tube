import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";


// get all videos
// first we will get the ispublished, title,sort,order,page,limit from the req.query
// then we will find the videos by that filter if any 
// then we will send the response
const getAllVideos = asyncHandler(async (req, res) => {
  const { ispublished,title,sort="createdAt",order="desc",page=1,limit=10 } = req.query;

  const filter = {};
//   page = parseInt(page)
//   limit = parseInt(limit)
  const skip = (page-1)*limit

  if (ispublished === "true") {
    filter.ispublished = true;
  } else if (ispublished === "false") {
    filter.ispublished = false;
  }
  if(title){
    filter.title = {$regex: title, $options: "i" }
  }

  const sortOrder = order== "asc"? 1 : -1;
  

  const videos = await Video.find(filter).sort({[sort]:sortOrder}).skip(skip).limit(limit)

  if (!videos) {
    throw new ApiError(500, "something went worng");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {
         videos, 
         total_videos: videos.length }, 
         "videos fetched successfully"
        ));
});

//  publish a video
//  first i get an title and description form the req.body
// then i will get the video and thumbnail local path from the mutlter middleware
// then we will validate that and upload to the cloudinary
// and then we will create and new videoInstance and save that infor videoUrl thumbnail and ann in the DB
const publishAVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;

  if (!title || !description) {
    throw new ApiError(400, "All fileds are required");
  }

  const videoFileLocalPath = req.files?.videoFile[0]?.path;
  const thumbnailLocalPath = req.files?.thumbnail[0]?.path;

  if (!videoFileLocalPath) {
    throw new ApiError(400, "Video file is required");
  }
  if (!thumbnailLocalPath) {
    throw new ApiError(400, "thumbnail is required");
  }
  const videoFile = await uploadOnCloudinary(videoFileLocalPath);
  const thumbnail = await uploadOnCloudinary(thumbnailLocalPath);

  // console.log(videoFile.url,"uploaded cloudinary ");

  const newVideo = await Video.create({
    videofile: videoFile.url,
    thumbnail: thumbnail.url,
    duration: videoFile.duration,
    title,
    description,
    ispublished: true,
    owner: req.user._id,
  });

  if (!newVideo) {
    throw new ApiError(500, "Something went wrong while uploading the video");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        newVideo,
        "Video and thumbnail uploaded successfully"
      )
    );
});

// get video by id
// first we will get the video id from the req.params
// then we will find the video by that id amd also populate the owner
// then we will send the response
const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new ApiError(404, "video not found");
  }

  const video = await Video.findById(videoId).populate(
    "owner",
    "username email fullname avatar"
  );

  if (!video) {
    throw new ApiError(404, "video not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, video, "video fetched successFully"));
});

// update a video
// then we will get the videoId from params title and description from req.body and thumbnail from req.file
// then we validate them and update only if they are present
// then we will find the video by video id
//  then we will authenticate the user by comparing owner id and the id we get from our verify jwt middleware
// if user is authorizie then we can update that fileds and send the res
const updateVideo = asyncHandler(async (req, res) => {
  console.log(req.body);
  const { title, description } = req.body;
  const { videoId } = req.params;

  if (!videoId) {
    throw new ApiError(404, "video not found");
  }
  if (title && title.trim() === "") {
    throw new ApiError(400, "Title is required");
  }
  if (description && description.trim() === "") {
    throw new ApiError(400, "Description is required");
  }
  const video = await Video.findById(videoId).populate(
    "owner",
    "username email"
  );

  if (!video) {
    throw new ApiError(404, "video not found ");
  }
  if (video.owner._id.toString() !== req.user._id.toString()) {
    throw new ApiError(401, "You are not authorized to perform this action");
  }
  if (req.file?.path) {
    const thumbnailUpload = await uploadOnCloudinary(req.file.path);
    if (!thumbnailUpload || !thumbnailUpload.url) {
      throw new ApiError(500, "Error uploading thumbnail");
    }
    video.thumbnail = thumbnailUpload.url;
  }

  if (title) video.title = title;
  if (description) video.description = description;

  await video.save();

  return res
    .status(200)
    .json(new ApiResponse(200, video, "video updated successfully"));
});

// delete a video
// first we will get the video id from the req.params
// then we will find the video by that id
// then we will authenticate the user by comparing owner id and the id we get from our verify jwt middleware
// if user is authorizie then we can delete that video
const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new ApiError(404, "video not found");
  }
  const video = await Video.findById(videoId).populate(
    "owner",
    "username email"
  );

  if (!video) {
    throw new ApiError(404, "video not found ");
  }

  if (video.owner._id.toString() !== req.user._id.toString()) {
    throw new ApiError(401, "You are not authorized to perform this action");
  }

  await video.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Video deleted Successfully"));
});

// toggle publish status
// first we will get the video id from the req.params
// then we will find the video by that id
// then we will authenticate the user by comparing owner id and the id we get from our verify jwt middleware
// if user is authorizie then we can toggle the publish status

const togglePublishStatus = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new ApiError(404, "video not found");
  }

  const video = await Video.findById(videoId).populate(
    "owner",
    "username email"
  );

  if (video.owner._id.toString() !== req.user._id.toString()) {
    throw new ApiError(401, "You are not authorized to perform this action");
  }

  video.ispublished = !video.ispublished;

  await video.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        video,
        `Video ${video.ispublished ? "published" : "unpublished"} successfully`
      )
    );
});

export {
  publishAVideo,
  getAllVideos,
  getVideoById,
  updateVideo,
  deleteVideo,
  togglePublishStatus,
};
