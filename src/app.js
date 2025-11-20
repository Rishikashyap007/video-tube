import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { userRouter } from "./routes/userRoutes.js";
import { videoRoutes } from "./routes/videoRoute.js";
import { tweetRoutes } from "./routes/tweetRoutes.js";
import { playlistRoute } from "./routes/playlistRoute.js";
import { commentRoute } from "./routes/commentRoutes.js";
import { likeRoute } from "./routes/likeRoute.js";
import { subscriptionRoutes } from "./routes/subscriptionRoutes.js";
import { dashboardRoute } from "./routes/dashboardRoutes.js";
const app = express();

app.use(
  cors({
    origin: process.env.ORIGIN,
    credentials: true,
  })
);
app.use(express.json({limit:"16kb"}))
app.use(express.urlencoded({
    extended:true,limit:"16kb"
}))
app.use(express.static("public"))

app.use(cookieParser())

// routes

app.use("/api/v1/user",userRouter)
app.use("/api/v1/video",videoRoutes)
app.use("/api/v1/tweet",tweetRoutes)
app.use("/api/v1/playlist",playlistRoute)
app.use("/api/v1/comment",commentRoute)
app.use("/api/v1/like",likeRoute)
app.use("/api/v1/subscription",subscriptionRoutes)
app.use("/api/v1/dashboard",dashboardRoute)

export { app };
