import { Router } from "express";
import { upload } from "../middlewares/multer.middleware.js";
import { deleteVideo, getAllVideos, getVideoById, publishAVideo, togglePublishStatus, updateVideo } from "../controllers/videoController.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const videoRoutes = Router();


videoRoutes.route('/upload').post(verifyJWT, upload.fields(
    [
    {
       name:"videoFile",
       maxCount:1
    },
    {
        name:"thumbnail",
        maxCount:1
    }
]),publishAVideo)
videoRoutes.route("/videos").get(getAllVideos)
videoRoutes.route('/:videoId')
.get(verifyJWT,getVideoById)
.patch(verifyJWT,upload.single("thumbnail") ,updateVideo)
.delete(verifyJWT,deleteVideo)

videoRoutes.route('/toggle-publish/:videoId').patch(verifyJWT,togglePublishStatus)


export {videoRoutes}