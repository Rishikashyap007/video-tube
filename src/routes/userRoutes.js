import { Router } from "express";
import { upload } from "../middlewares/multer.middleware.js";
import { changeCurrentPassword, getCurrentUser, loginUser, logoutUser, refreshAccessToken, registerUser, updateUser, updateUserAvatar, updateUserCoverImage } from "../controllers/userController.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const userRouter = Router();

userRouter.route("/register").post(upload.fields(
    [{
        name:"avatar",
        maxCount:1
    },
     {
        name:"coverImage",
        maxCount:1
     }]),registerUser)

     userRouter.route("/login").post(loginUser)
    //  Protected routes
     userRouter.route('/logout').post(verifyJWT,logoutUser)
     userRouter.route('/update-user').patch(verifyJWT,updateUser)
     userRouter.route('/update-user-avatar').patch(verifyJWT, upload.single("avatar"),updateUserAvatar)
     userRouter.route('/update-user-cover-image').patch(verifyJWT,upload.single("coverImage"),updateUserCoverImage)
     userRouter.route('/get-user').get(verifyJWT,getCurrentUser)
     userRouter.route('/change-password').post(verifyJWT,changeCurrentPassword)
     userRouter.route('/refresh-access-token').post(refreshAccessToken)

export { userRouter };
