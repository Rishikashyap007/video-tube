import { Like } from "../models/like.model.js";
import { Subscription } from "../models/subscription.model.js";
import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getChannelStats = asyncHandler(async (req, res) => {
    // TODO: Get the channel stats like total video views, total subscribers, total videos, total likes etc.

    // total videos
    const videos = await Video.find({ owner: req.user._id });
    if (videos.length === 0) {
        throw new ApiError(404, "videos not found");
    }

    const total_videos = videos.length;

    // total-views
    let total_videos_views = 0;

    videos.forEach((video) => {
        total_videos_views += video.views;
    });

    // total subscribers

    const total_subscribers = await Subscription.countDocuments({
        channel: req.user._id,
    })
    
    const videoIds = videos.map((video)=>video.id)
    // total-likes
    const total_likes = await Like.countDocuments({video: {$in: videoIds}})

    return res.status(200).json(new ApiResponse(200,{
        total_videos:total_videos,
        total_videos_views:total_videos_views,
        total_subscribers:total_subscribers,
        total_likes:total_likes
    },
    "Channel stats fetched successfully"
))
});

const getChannelVideos = asyncHandler(async (req, res) => {
    // TODO: Get all the videos uploaded by the channel
    const videos = await Video.find({owner:req.user._id})

    if(!videos){
        throw new ApiError(404,"Channel videos not found")
    }

    return res.status(200).json(new ApiResponse(200,videos,"Channel videos "))
})

export { getChannelStats,getChannelVideos };
