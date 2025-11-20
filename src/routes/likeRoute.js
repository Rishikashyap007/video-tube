import { Router } from "express";
import { getLikedVideos, toggleCommentLike, toggleTweetLike, toggleVideoLike } from "../controllers/LikeController.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
const likeRoute = Router()

likeRoute.use(verifyJWT)

likeRoute.route('/toggle/v/:videoId').post(toggleVideoLike)
likeRoute.route('/toggle/c/:commentId').post(toggleCommentLike)
likeRoute.route('/toggle/t/:tweetId').post(toggleTweetLike)
likeRoute.route('/videos').get(getLikedVideos)

export {likeRoute}