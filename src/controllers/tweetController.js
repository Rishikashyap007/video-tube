import { Tweet } from "../models/tweet.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createTweet = asyncHandler(async (req, res) => {
  //TODO: create tweet
  const { content } = req.body;

  if (!content) {
    throw new ApiError(400, "content is required to tweet");
  }

  const tweet = await Tweet.create({
    content,
    owner: req.user._id,
  });

  const createdTweet = await Tweet.findById(tweet._id);

  if (!createdTweet) {
    throw new ApiError(500, "something went wrong while creating tweet");
  }

  return res
    .status(201)
    .json(new ApiResponse(200, createdTweet, "Tweeted successfully"));
});

const getUserTweets = asyncHandler(async (req, res) => {
  // TODO: get user tweets
  const {userId} = req.params

  if(!userId){
    throw new ApiError(400,"userId is required")
  }
  const tweets = await Tweet.find({ owner: userId }).populate(
    "owner",
    "username fullname avatar email"
  );

  if (!tweets) {
    return ApiError(400, "tweets not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, tweets, "Tweets fetched successfully"));
});

const updateTweet = asyncHandler(async (req, res) => {
  //TODO: update tweet
  const { tweetId } = req.params;
  const { content } = req.body;

  if (!tweetId) {
    throw new ApiError(404, "tweet not found");
  }
  if (content && content.trim() === "") {
    throw new ApiError(404, "content is required");
  }

  const tweet = await Tweet.findById(tweetId).populate(
    "owner",
    "username email"
  );

  if (tweet.owner._id.toString() !== req.user._id.toString()) {
    throw new ApiError(401, " You are not authorized to perform this action");
  }

  if (content) {
    tweet.content = content;
  }
  await tweet.save({ validateBeforeSave: true });

  return res
    .status(201)
    .json(new ApiResponse(201, tweet, "Tweet updated successfully"));
});

const deleteTweet = asyncHandler(async (req, res) => {
  //TODO: delete tweet
  const { tweetId } = req.params;
  if (!tweetId) {
    throw new ApiError(404, "tweet not found");
  }

  const tweet = await Tweet.findById(tweetId).populate(
    "owner",
    "username email"
  );
  if (tweet.owner._id.toString() !== req.user._id.toString()) {
    throw new ApiError(401, " You are not authorized to perform this action");
  }

  if (!tweet) {
    throw new ApiError(404, "tweet not found");
  }
  await tweet.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Tweet Deleted successfully"));
});


export {
    createTweet,
    updateTweet,
    deleteTweet,
    getUserTweets
}