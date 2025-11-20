import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken"

// auth middleware
// this middleware is used to verify the user
// first we get the access token from the cookies or the header
//  then we verify the token and get the decoded user._id
// then we find the user by that id in the DB
// then we set the user in the req.user

export const verifyJWT = asyncHandler(async(req,res,next)=>{
    try {
        const token = req.cookies.acessToken || req.header("Authorization")
    
        if(!token){
            throw new ApiError(401,"unauthorized user")
        }
    
        const decodedToken = await jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
    
        const user = await User.findById(decodedToken._id)
    
        if(!user){
            throw new ApiError(404,"user not found")
        }
    
        req.user = user
        next()
    } catch (error) {
        throw new ApiError(401,`${error?.message} || Unauthorized user`)
    }
    
})

