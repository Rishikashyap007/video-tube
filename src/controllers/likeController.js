import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Video } from "../models/video.model.js";
import { Like } from "../models/like.model.js";
import { Comment } from "../models/comment.model.js";
import { Tweet } from "../models/tweet.model.js";

const toggleVideoLike = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    if (!videoId) {
        throw new ApiError(400, "Video id is required");
    }

    const isValid = await Video.findById(videoId);
    if (!isValid) {
        throw new ApiError(404, "video does not exist");
    }

    const existingLike = await Like.findOne({
        video: videoId,
        likedBy: req.user._id,
    });

    if (existingLike) {
        await existingLike.deleteOne();
        const likeCount = await Like.countDocuments({ video: videoId });
        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    { likeCount: likeCount },
                    "Video unliked successfully"
                )
            );
    }

    const likedVideo = await Like.create({
        video: videoId,
        likedBy: req.user._id,
    });
    const likeCount = await Like.countDocuments({ video: videoId });
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { likedVideo, likeCount },
                "Video liked successfully"
            )
        );
});

const toggleCommentLike = asyncHandler(async (req, res) => {
    const { commentId } = req.params;

    if (!commentId) {
        throw new ApiError(400, "Comment id Required");
    }

    const isCommentIdValid = await Comment.findById(commentId);
    if (!isCommentIdValid) {
        throw new ApiError(404, "Comment not found");
    }

    const existingLiked = await Like.findOne({
        comment: commentId,
        likedBy: req.user._id,
    });

    if (existingLiked) {
        await existingLiked.deleteOne();
        const likeCount = await Like.countDocuments({ comment: commentId });
        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    { likeCount: likeCount },
                    "Comment unliked successfully"
                )
            );
    }

    const likedComment = await Like.create({
        comment: commentId,
        likedBy: req.user._id,
    });
    const likeCount = await Like.countDocuments({ comment: commentId });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { likedComment, likeCount },
                "comment Liked successfully"
            )
        );
});

const toggleTweetLike = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;

    if (!tweetId) {
        throw new ApiError(400, "Tweet id Required");
    }

    const isTweetIdValid = await Tweet.findById(tweetId);
    if (!isTweetIdValid) {
        throw new ApiError(404, "Tweet not found");
    }

    const existingLiked = await Like.findOne({
        tweet: tweetId,
        likedBy: req.user._id,
    });

    if (existingLiked) {
        await existingLiked.deleteOne();
        const likeCount = await Like.countDocuments({ tweet: tweetId });
        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    { likeCount: likeCount },
                    "tweet unliked successfully"
                )
            );
    }

    const likedTweet = await Like.create({
        tweet: tweetId,
        likedBy: req.user._id,
    });
    const likeCount = await Like.countDocuments({ tweet: tweetId });
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { likedTweet, likeCount },
                "tweet Liked successfully"
            )
        );
});

const getLikedVideos = asyncHandler(async (req, res) => {
    //TODO: get all liked videos
    const AllLikedVideos = await Like.find({ likedBy: req.user._id }).populate("video")
    .populate(
        "likedBy",
        "fullname username email avatar"
    );

    if (!AllLikedVideos) {
        throw new ApiError(404, "no liked videos....");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, AllLikedVideos, "users Liked videos"));
});

export { toggleVideoLike, toggleCommentLike, toggleTweetLike, getLikedVideos };
