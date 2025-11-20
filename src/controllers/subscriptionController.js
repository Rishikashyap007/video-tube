import { Subscription } from "../models/subscription.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const toggleSubscription = asyncHandler(async (req, res) => {
    const { channelId } = req.params;
    // TODO: toggle subscription
    if (!channelId) {
        throw new ApiError(400, "Channel id required");
    }

    const isSubscribed = await Subscription.findOne({
        channel: channelId,
        subscriber: req.user._id,
    });

    if (isSubscribed) {
        await isSubscribed.deleteOne();
        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    isSubscribed,
                    "Channel unsubscribed successfully"
                )
            );
    }
    const subscibedChannel = await Subscription.create({
        channel: channelId,
        subscriber: req.user._id,
    });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                subscibedChannel,
                "channel subscribed successfully"
            )
        );
});

const getUserChannelSubscribers = asyncHandler(async (req, res) => {
    const { channelId } = req.params;

    if (!channelId) {
        throw new ApiError(400, "Channel id required");
    }

    const ChannelSubscribers = await Subscription.find({
        channel: channelId,
    }).populate("subscriber", "username fullname email avatar");

    if (ChannelSubscribers.length === 0) {
        throw new ApiError(404, "No subscribers found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { ChannelSubscribers, total_count: ChannelSubscribers.length },
                "user Channel subscribers"
            )
        );
});

const getSubscribedChannels = asyncHandler(async (req, res) => {
    const { subscriberId } = req.params;

    if (!subscriberId) {
        throw new ApiError(400, "subscriberId is required");
    }

    const SubscribedChannels = await Subscription.find({
        subscriber: subscriberId,
    }).populate("channel", "username fullname email avatar");

    if (SubscribedChannels.length === 0) {
        throw new ApiError(404, "No subscribed Channels");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { SubscribedChannels, total_count: SubscribedChannels.length },
                "Subscribed Channels List"
            )
        );
});

export { toggleSubscription, getUserChannelSubscribers, getSubscribedChannels };
