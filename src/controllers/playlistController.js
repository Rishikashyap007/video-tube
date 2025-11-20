import { Playlist } from "../models/playlist.model.js";
import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createPlaylist = asyncHandler(async (req, res) => {
    const { name, description } = req.body;

    if (name.trim() === "") {
        throw new ApiError(400, "name is required");
    }
    if (description.trim() === "") {
        throw new ApiError(400, "description is required");
    }

    const playlist = await Playlist.create({
        name,
        description,
        owner: req.user._id,
    });
    const createdPlaylist = await Playlist.findById(playlist._id);

    if (!createdPlaylist) {
        throw new ApiError(500, "something went wrong while creating playlist");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, playlist, "Playlist created successfully"));
});

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params;

    if (!playlistId) {
        throw new ApiError(400, "playlist id is required");
    }
    if (!videoId) {
        throw new ApiError(400, "videoId is required");
    }
    const video = await Video.findById(videoId);
    if (!video) {
        throw new ApiError(404, "Video does not exist");
    }
    const playlist = await Playlist.findById(playlistId);

    if (!playlist) {
        throw new ApiError(404, "playlist not found");
    }

    if (playlist.owner._id.toString() !== req.user._id.toString()) {
        throw new ApiError(
            401,
            " You are not authorized to perform this action"
        );
    }

    const videoIndex = playlist.videos.findIndex(
        (vId) => vId.toString() === videoId.toString()
    );
    if (videoIndex !== -1) {
        throw new ApiError(400, " Video already exists in playlist");
    }
    playlist.videos.push(videoId);

    await playlist.save({ validateBeforeSave: true });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                playlist,
                "Video added in playlist successfully"
            )
        );
});

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params;

    if (!playlistId) {
        throw new ApiError(400, "playlist id is required");
    }
    if (!videoId) {
        throw new ApiError(400, "videoId is required");
    }

    const playlist = await Playlist.findById(playlistId);

    if (!playlist) {
        throw new ApiError(404, "playlist not found");
    }

    if (playlist.owner._id.toString() !== req.user._id.toString()) {
        throw new ApiError(
            401,
            " You are not authorized to perform this action"
        );
    }

    const videoIndex = playlist.videos.findIndex(
        (vId) => vId.toString() === videoId.toString()
    );

    if (videoIndex === -1) {
        throw new ApiError(404, "Video not found in playlist");
    }

    playlist.videos.splice(videoIndex, 1);

    await playlist.save({ validateBeforeSave: true });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                playlist,
                "Video removed from the playlist successfully"
            )
        );
});

const deletePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params;
    if (!playlistId) {
        throw new ApiError(400, "playlist id is required");
    }

    const playlist = await Playlist.findById(playlistId);

    if (!playlist) {
        throw new ApiError(404, "playlist not found");
    }

    if (playlist.owner._id.toString() !== req.user._id.toString()) {
        throw new ApiError(
            401,
            " You are not authorized to perform this action"
        );
    }

    await playlist.deleteOne();

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "video Deleted successfully"));
});

const updatePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params;
    const { name, description } = req.body;

    if (!playlistId) {
        throw new ApiError(400, "playlist id is required");
    }

    if (name && name.trim() === "") {
        throw new ApiError(400, "name is required");
    }
    if (description && description.trim() === "") {
        throw new ApiError(400, "description is required");
    }

    const playlist = await Playlist.findById(playlistId);

    if (!playlist) {
        throw new ApiError(404, "playlist not found");
    }

    if (playlist.owner._id.toString() !== req.user._id.toString()) {
        throw new ApiError(
            401,
            " You are not authorized to perform this action"
        );
    }

    if (name) {
        playlist.name = name;
    }
    if (description) {
        playlist.description = description;
    }

    await playlist.save({ validateBeforeSave: true });

    return res
        .status(200)
        .json(new ApiResponse(200, playlist, "playlist updated successfully"));
});

const getPlaylistById = asyncHandler(async (req, res) => {
    const { playlistId } = req.params;

    if (!playlistId) {
        throw new ApiError(400, "playlist id is required");
    }

    const playlist = await Playlist.findById(playlistId)
        .populate("videos")
        .populate("owner", "username email avatar fullname");

    if (!playlist) {
        throw new ApiError(404, "playlist not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(200, playlist, "Playlist info fethced succesfully ")
        );
});

const getUserPlaylists = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    //TODO: get user playlists
    if (!userId) {
        throw new ApiError(400, "user id is required");
    }

    const playlists = await Playlist.find({ owner: userId })
        .populate("videos")
        .populate("owner", "username email avatar fullname");

    if (playlists.length === 0) {
        throw new ApiError(404, "playlist not found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, playlists, "User saved playlists"));
});

export {
    createPlaylist,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist,
    getPlaylistById,
    getUserPlaylists,
};
