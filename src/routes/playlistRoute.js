import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    addVideoToPlaylist,
    createPlaylist,
    deletePlaylist,
    getPlaylistById,
    getUserPlaylists,
    removeVideoFromPlaylist,
    updatePlaylist,
} from "../controllers/playlistController.js";

const playlistRoute = Router();

playlistRoute.use(verifyJWT);

playlistRoute.route("/").post(createPlaylist);
playlistRoute
    .route("/add-video/:playlistId/:videoId")
    .patch(addVideoToPlaylist);
playlistRoute
    .route("/remove-video/:playlistId/:videoId")
    .patch(removeVideoFromPlaylist);
playlistRoute.route("/user-playlist/:userId").get(getUserPlaylists);
playlistRoute
    .route("/:playlistId")
    .get(getPlaylistById)
    .patch(updatePlaylist)
    .delete(deletePlaylist);

export { playlistRoute };
