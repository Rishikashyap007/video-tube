import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    getSubscribedChannels,
    getUserChannelSubscribers,
    toggleSubscription,
} from "../controllers/subscriptionController.js";

const subscriptionRoutes = Router();

subscriptionRoutes.use(verifyJWT);

subscriptionRoutes.route("/toggle/:channelId").post(toggleSubscription);
subscriptionRoutes
    .route("/channel-subscribers/:channelId")
    .get(getUserChannelSubscribers);
subscriptionRoutes
    .route("/subscribed-channels/:subscriberId")
    .get(getSubscribedChannels);

export { subscriptionRoutes };
