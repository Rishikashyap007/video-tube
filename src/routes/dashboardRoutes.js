import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { getChannelStats, getChannelVideos } from "../controllers/dashboardController.js";

const dashboardRoute = Router()

dashboardRoute.use(verifyJWT)

dashboardRoute.route('/get-channel-stats').get(getChannelStats)
dashboardRoute.route('/get-channel-videos').get(getChannelVideos)


export {dashboardRoute}