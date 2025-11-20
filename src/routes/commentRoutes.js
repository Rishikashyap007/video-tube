import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    addComment,
    deleteComment,
    getAllComments,
    updateComment,
} from "../controllers/commentController.js";

const commentRoute = Router();

commentRoute.use(verifyJWT);

commentRoute.route("/:videoId").get(getAllComments).post(addComment);
commentRoute.route("/c/:commentId").patch(updateComment).delete(deleteComment);

export { commentRoute };
