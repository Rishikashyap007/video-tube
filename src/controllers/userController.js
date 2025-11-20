import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import jwt from "jsonwebtoken"

const genrateTokens = async (id) => {
  const user = await User.findById(id);

  const acessToken = await user.genrateAcessToken();
  const refreshToken = await user.genrateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });
  return { acessToken, refreshToken };
};
// register user 
// first validate the user input
// then check is user already registered or not
// then get the avatar and cover image local path from the multer middle ware
// then validate that and upload that to the cloudinary and get the url
// then create the user
// then send the user deatils in the response 
export const registerUser = asyncHandler(async (req, res) => {
  const { username, email, fullname, password } = req.body;

  if (
    [username, email, fullname, password].some((field) => field?.trim() === "")
  ) {
    throw new ApiError(400, "ALL fileds are required");
  }

  const existedUser = await User.findOne({ email });
  if (existedUser) {
    throw new ApiError(409, "User Already registered");
  }

  const avatarLocalPath = req.files?.avatar[0]?.path;
  const coverImageLocalPath = req.files?.coverImage[0]?.path;

  if (!avatarLocalPath) {
    throw new ApiError(400, "avatar file is mising");
  }
  const avatar = await uploadOnCloudinary(avatarLocalPath);
  if (!coverImageLocalPath) {
    throw new ApiError(400, "coverImage file is mising");
  }
  const coverImage = await uploadOnCloudinary(coverImageLocalPath);
  console.log(
    avatarLocalPath,
    coverImageLocalPath,
    "Local path",
    avatar,
    coverImage,
    "From cloudinary"
  );
  const user = await User.create({
    fullname,
    username,
    email,
    password,
    avatar: avatar.url || "",
    coverImage: coverImage.url || "",
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while regestring the user");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, createdUser, "User registered successfully"));
});
// login user
// first validate the user input 
// then check is user registered or not
// then check the password is valid or not 
// the genrate the access and refresh token 
// then send teh user details in the response and set the cookies 
export const loginUser = asyncHandler(async (req, res) => {
  try {
    console.log(req.body);
    const { email, password } = req.body;
    if (!email || !password) {
      throw new ApiError(400, "All fields are required");
    }

    const user = await User.findOne({ email });

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const isPasswordMatched = await user.comparePassword(password);

    if (!isPasswordMatched) {
      throw new ApiError(401, "Invalid credentials");
    }

    const { acessToken, refreshToken } = await genrateTokens(user._id);

    const loggedInUser = await User.findById(user._id).select(
      "-password -refreshToken"
    );

    if (!loggedInUser) {
      throw new ApiError(500, "Something went wrong while logging in the user");
    }

   const options = {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    };
    return res
      .status(200)
      .cookie("refreshToken", refreshToken, options)
      .cookie("acessToken", acessToken, options)
      .json(
        new ApiResponse(
          200,
          { loggedInUser, acessToken },
          "User Logged in successfully"
        )
      );
  } catch (error) {
    console.log(error, "Error while logging in the user");
  }
});
// logout user 
// first get the userid from the verify user middleware 
// then find teh user by that id 
// then set refresh token to the undefined in the DB
// then send the response and clear the cookies 
export const logoutUser = asyncHandler(async(req,res)=>{
  const user = await User.findByIdAndUpdate(req.user._id,{
    $set:{
      refreshToken : undefined
    }
  },{
    new:true
  })
const options = {
  httpOnly: true,
  secure: true,
}

return res.status(200)
.clearCookie("refreshToken",options)
.clearCookie("acessToken",options)
.json(new ApiResponse(200,{},"User logged out successfully"))

})
// refresh access token - to refresh the access token after it expires
// for this firts we will get the refresh token from the cookies or the body
// then we will verify the token or get teh decoded token 
// from this decoded information we will get the user id
// then we will find the user by that id
// then we will check the refrsh token is valid or not bt comparing it with rteh stored refreshtoken in db
// then we will genrate the new access token and refresh token and set it in the cookies and also update the refresh token in the db
// then we will send the response
export const refreshAccessToken = asyncHandler(async(req,res)=>{
  const inComingRefreshToken = req.cookie.refreshToken || req.body.refreshToken

  if(!inComingRefreshToken){
    throw new ApiError(400,"Refresh Token is required")
  }

  try {
    const decodedToken = await jwt.verify(inComingRefreshToken,process.env.REFRESH_TOKEN_SECRET)

    if(!decodedToken){
      throw new ApiError(400,"Invalid Refresh Token")
    }

    const user = await User.findById(decodedToken._id)

    if(!user){
      throw new ApiError(404,"user not found")
    }

    if(inComingRefreshToken !== user.refreshToken){
      throw new ApiError(401,"Invalid or expired refresh token ")
    }

    const {acessToken,refreshToken:newRefreshToken} =  await genrateTokens(user._id)

    user.refreshToken = newRefreshToken
    await user.save({ validateBeforeSave: false });

    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    }

    return res.status(201)
        .cookie("acessToken",acessToken,options)
        .cookie("refreshToken",newRefreshToken,options)
        .json(new ApiResponse(201,{},"token refreshed successfully"))

    
  } catch (error) {
    console.log(error,"error while refreshing tokens");
    throw new ApiError(500,"something went wrong")
  }
})

// update user
// first we will get the user id from the verify user middleware
// then we will find the user by that id
// then we will update the user
// then we will send the response
export const updateUser = asyncHandler(async(req,res)=>{
  try {
    const {email,fullname} = req.body

    if(!email || !fullname){
      throw new ApiError(400,"All fields are required")
    }

    const user = await User.findByIdAndUpdate(req.user._id,{
      $set:{
        fullname,
        email
      }
    },{new:true}).select("-password -refreshToken")

    if(!user){
      throw new ApiError(500,"Something went wrong while updating the user")
    }

    return res.status(200).json(new ApiResponse(200,user,"User updated successfully"))
  } catch (error) {
    console.log(error,"Error while updating the user");
  }
})
// get current user
// first we will get the user id from the verify user middleware
// then we will find the user by that id
export const getCurrentUser= asyncHandler(async(req,res)=>{
   const user = await User.findById(req.user._id).select("-password -refreshToken")
   return res.status(200).json(new ApiResponse(200,user,"User found successfully"))
})
// update user avatar
// first we will get the avatar from the req.file
// then we will upload the avatar on cloudinary
// then we will update the user avatar
export const updateUserAvatar= asyncHandler(async(req,res)=>{
  console.log(req.file,"files")
  const avatarLocalPath =  req.file?.path

  if(!avatarLocalPath){
    throw new ApiError(400,"avatar is required")
  }
  const avatar = await uploadOnCloudinary(avatarLocalPath)

  if(!avatar.url){
    throw new ApiError(500,"Something went wrong while uploading the avatar")
  }

  const user = await User.findByIdAndUpdate(req.user._id,{
    $set:{
      avatar : avatar.url
    }
  },{new:true}).select("-password -refreshToken")

  return res.status(200).json(new ApiResponse(200,user,"Avatar updated successfully"))
})
// update user cover image
// first we will get the coverImage from the req.file
// then we will upload the coverImage on cloudinary
// then we will update the user coverImage
export const updateUserCoverImage= asyncHandler(async(req,res)=>{
  const coverImageLocalPath =  req.file?.path

  if(!coverImageLocalPath){
    throw new ApiError(400,"coverImage is required")
  }
  const coverImage = await uploadOnCloudinary(coverImageLocalPath)

  if(!coverImage.url){
    throw new ApiError(500,"Something went wrong while uploading the coverImage")
  }

  const user = await User.findByIdAndUpdate(req.user._id,{
    $set:{
      coverImage : coverImage.url
    }
  },{new:true}).select("-password -refreshToken")

  return res.status(200).json(new ApiResponse(200,user,"CoverImage updated successfully"))
})
// change current password
// first we will get the currentPassword and newPassword from the req.body
// then we will find the user by that id
// then we will compare the currentPassword with the user password
// then we will update the user password
// then we will send the response
export const changeCurrentPassword= asyncHandler(async(req,res)=>{
  const {currentPassword,newPassword}= req.body

  if(!currentPassword || !newPassword){
    throw new ApiError(400,"All fields are required")
  }
  const user = await User.findById(req.user._id)

  const isCurrentPasswordValid = await user.comparePassword(currentPassword)

  if(!isCurrentPasswordValid){
    throw new ApiError(401,"Current password is incorrect")
  }

  user.password = newPassword
  await user.save({validateBeforeSave:false})

  return res.status(200).json(new ApiResponse(200,{},"Password changed successfully"))
})

// get user channel profile
// first we will get the username from the req.params
// then we will use aggregation as we need the data from multiple collections
// first we will us the match operator to find the user by username
// then we will use the lookup operator to join the subscriptions collection
// then we will use the addFields operator to add the count of subscribers and subscribers count
// then we will use the project operator to select the required fields
// then we will send the response
export const getUserChannelProfile = asyncHandler(async(req,res)=>{
   const {username} = req.params

   if(!username){
    throw new ApiError(400,"username is required")
   }

   const channel = await User.aggregate([
    {
      $match:{
        username
      }
    },
    {
      $lookup:{
        from:"subscriptions",
        localField:"_id",
        foreignField:"channel",
        as:"subscribers"
      }
    },
    {
      $lookup:{
        from:"subscriptions",
        localField:"_id",
        foreignField:"subscriber",
        as:"subscribeTo"
      }
    },
    {
      $addFields:{
        subscribersCount : {$size : "subscribers"},
        channelSubscribedToCount :{$size : "subscribeTo"},
        isSubscribe:{
          $cond:{
            if:{$in : [req.user._id , "$subscribers.subscriber"]},
            then:true,
            else:false,
          }
        }
      }
    },
    {
      $project:{
        fullname:1,
        username:1,
        email:1,
        avatar:1,
        coverImage:1,
        subscribersCount:1,
        channelSubscribedToCount:1,
        isSubscribe:1
      }
    }
   ])

   if(!channel){
    throw new ApiError(404,"channel not found ")
   }

   return res.status(200).json(new ApiResponse(200,channel,"Channel fetched successfully"))
})
// get watch history
// first we will use aggregation as we need the data from multiple collections
// first we will us the match operator to find the user by id
// then we will use the lookup operator to join the videos collection
// then we will use the addFields operator to add the owner field
// then we will use the project operator to select the required fields
// then we will send the response
export const getWatchHistory = asyncHandler(async(req,res)=>{
  const user = await User.aggregate([
    {
      $match:{
        _id:mongoose.Types.ObjectId(req.user._id)
      }
    },
    {
      $lookup:{
        from:"videos",
        localField:"video",
        foreignField:"_id",
        as:"watchHistory",
        pipeline:[
          {
            $lookup:{
              from:"users",
              localField:"owner",
              foreignField:"_id",
              as:"owner",
              pipeline:[
                {
                  $project:{
                      fullname:1,
                      avatar:1,
                      username:1
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      $addFields:{
        owner:{
          $first:"owner"
        }
      }
    }
  ])

  return res.status(200)
   .json(
     new ApiResponse(
      200,user,"user watchehistory fetched successfully"
     )
   )
})