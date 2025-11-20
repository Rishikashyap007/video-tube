import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { createTweet, deleteTweet, getUserTweets, updateTweet } from "../controllers/tweetController.js";

const tweetRoutes = Router();
tweetRoutes.use(verifyJWT);

tweetRoutes.route('/').post(createTweet)
tweetRoutes.route("/user/:userId").get(getUserTweets)
tweetRoutes.route('/:tweetId').patch(updateTweet).delete(deleteTweet)


export { tweetRoutes };
