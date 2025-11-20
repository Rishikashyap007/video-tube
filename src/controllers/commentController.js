import { Comment } from "../models/comment.model.js";
import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const addComment = asyncHandler(async (req, res) => {
    // TODO: add a comment to a video
    const { videoId } = req.params;
    const { content } = req.body;

    if (content.trim() === "") {
        throw new ApiError(400, "content is required");
    }

    const video = await Video.findById(videoId);

    if (!video) {
        throw new ApiError(404, "video not found");
    }

    const comment = await Comment.create({
        content,
        video: video._id,
        owner: req.user._id,
    });

    if (!comment) {
        throw new ApiError(500, "something went woring while posting comment");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, comment, "comment posted successfully"));
});

const updateComment = asyncHandler(async (req, res) => {
    // TODO: update a comment
    const { commentId } = req.params;
    const { content } = req.body;

    if (content && content.trim() === "") {
        throw new ApiError(400, "content is required");
    }
    if (!commentId) {
        throw new ApiError(400, "Comment id is required");
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
        throw new ApiError(404, "Comment not found");
    }
    if (comment.owner._id.toString() !== req.user._id.toString()) {
        throw new ApiError(
            401,
            " You are not authorized to perform this action"
        );
    }

    if (content) {
        comment.content = content;
    }

    await comment.save({ validateBeforeSave: true });

    return res
        .status(200)
        .json(new ApiResponse(200, comment, "comment updated successfully"));
});

const deleteComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;

    if (!commentId) {
        throw new ApiError(400, "Comment id is required");
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
        throw new ApiError(404, "Comment not found");
    }
    if (comment.owner._id.toString() !== req.user._id.toString()) {
        throw new ApiError(
            401,
            " You are not authorized to perform this action"
        );
    }

    await comment.deleteOne();

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "comment deleted successfully"));
});

const getAllComments = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;
    if (!videoId) {
        throw new ApiError(400, "video id is required");
    }

    const comments = await Comment.find({ video: videoId })
        .populate("video")
        .populate("owner", "username fullname email avatar")
        .skip(skip)
        .limit(limit);

    if (!comments) {
        throw new ApiError(404, "No comments found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, comments, "Comments fetched successfully"));
});

export { addComment, updateComment, deleteComment, getAllComments };
