import asyncHandler from "../utils/asyncHandler.js"
import ApiError from "../utils/ApiError.js"
import User from "../models/user.model.js";
import ApiResponse from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import crypto from "crypto";
import { registerUserSchema }from "../validators/user.validation.js";
import { sendEmail } from "../services/sendEmail.js";

const generateAccessAndRefreshTokens=async(userId)=>{

    try{

      const user=await User.findById(userId);
      
      const accessToken= await user.generateAccessToken
      ();
      const refreshToken= await user.generateRefreshToken();
      console.log("AccessToken:",accessToken);
      console.log("Refresh Token",refreshToken);
      user.refreshToken=refreshToken;

      await user.save({ validateBeforeSave:false })

      return {accessToken,refreshToken}

    }catch(err)
    {
        throw new ApiError(500,"Something went wrong while generating refresh and access Token")

    }

}

const registerUser=asyncHandler(async(req,res)=>{
    try{
           const {username,email,password}=req.body;
    
    console.log("Req Body:",req.body)
    
    
   // Check if user exists
   const existedUser = await User.findOne({
        $or:[{ username },{ email }]
    })

   if(existedUser) {
    throw new ApiError(409,"User already exists")
   }


    const user= await User.create({
                  username,
                  email,
                  password,
                 
    
    })
    console.log("User:",user)

    // Generate verification token
        const verificationToken = user.generateEmailVerificationToken();

        await user.save();
          // Create verification URL
        const verificationUrl =`${process.env.BASE_URL}/api/v1/users/verify-email/${verificationToken}`;
       // Send email
        await sendEmail({

            to: user.email,

            subject: "Verify Your Email",

            html: `
                <h2>Email Verification</h2>

                <p>
                    Click below link to verify your email:
                </p>

                <a href="${verificationUrl}">
                    Verify Email
                </a>

                <p>
                    This link will expire in 10 minutes.
                </p>
            `
        }); 
      
        const createUser=await User.findById(user._id).select(
        "-password -refreshToken"
    )

    if(!createUser)
    {
        throw new ApiError(500,"Something went wrong while registering the user")
    }
   
    return res.status(201).json(
        new ApiResponse(200,createUser,"User registered successfully")
    )
       
    }catch(err)
    {
        throw new ApiError(500,err?.message || "User Registration Failed")
    }
 
})



const resendVerificationEmail = async (req, res) => {

  try {

    const { email } = req.body;

    const user =
      await User.findOne({ email });

    if (!user) {

      return res.status(404).json({
        message: "User not found"
      });

    }

    if (user.isVerified) {

      return res.status(400).json({
        message: "Email already verified"
      });

    }

    // Generate new token
    const verificationToken =
      user.generateEmailVerificationToken();

    await user.save();

    const verificationUrl =
      `${process.env.BASE_URL}/api/v1/users/verify-email/${verificationToken}`;

    await sendEmail({

      to: user.email,

      subject: "Resend Email Verification",

      html: `
        <h2>Email Verification</h2>
        <p>
          Click below link to verify your email:
        </p>

        <a href="${verificationUrl}">
          Verify Email
        </a>
      `
    });

    res.json({

      message:
      "Verification email sent again"

    });

  }
  catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};


const verifyEmail = async (req, res) => {

    try {

        const { token } = req.params;

        // Hash token
        const hashedToken =
            crypto
                .createHash("sha256")
                .update(token)
                .digest("hex");

        // Find user
        const user =
            await User.findOne({

                emailVerificationToken:
                    hashedToken,

                emailVerificationExpiry:
                    { $gt: Date.now() }

            });

        if (!user) {

            res.send(`
  <h2>Verification Link Expired ❌</h2>

  <p>
    Please request a new verification email.
  </p>

  <form method="POST" action="/api/v1/users/resend-verification">

    <input
      type="email"
      name="email"
      placeholder="Enter your email"
      required
    />

    <button type="submit">
      Resend Verification
    </button>

  </form>
`);

        }

        // Verify user
        user.isVerified = true;

        user.emailVerificationToken = undefined;

        user.emailVerificationExpiry = undefined;

        await user.save();

      res.send(`
  <h2>Email Verified Successfully ✅</h2>

  <p>
    Your email has been verified.
  </p>

  <a href="/login">
    Go to Login
  </a>
`);

    }
    catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

const loginUser=asyncHandler(async(req,res)=>{
   
    
    const {username,email,password}=req.body;
    

    if(!(username || email))
    {
        throw new ApiError(409,"Username or email is required")
    }

    const user=await User.findOne({
        $or:[
            {username},
            {email}
        ]
    })
   const permissions = ROLE_PERMISSIONS[user.role];

    if(!user){
        throw new ApiError(404,"User does not exists")
    }

   const isPasswordValid = await user.isPasswordCorrect(password)
   if(! isPasswordValid)
   {
    throw new ApiError(401,"Invalid User Credentials")
   }

  const {accessToken,refreshToken}= await generateAccessAndRefreshTokens(user._id)
  
  const loggedInUser= await User.findById(user._id).select("-password -refreshToken")
  
  const options={

      httpOnly:true,
      secure:true,
  }

  return res
     .status(200)
     .cookie("accessToken",accessToken,options)
     .cookie("refreshToken",refreshToken,options)
     .json(
        new ApiResponse(
            200,
            {
                user:loggedInUser,permissions
            },
            "User Logged In Successfully"
        )
     )
         


})

const logOutUser=asyncHandler(async(req,res)=>{

   await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{
                refreshToken:undefined
            }
        },
        {
            new:true
        }
    )

    const options={

      httpOnly:true,
      secure:true,
  }

  return res
      .status(200)
      .clearCookie("accessToken",options)
      .clearCookie("refreshToken",options)
      .json(new ApiResponse(200,{},"User Logged Out Successfully"))
})

const refreshAccessToken=asyncHandler(async(req,res)=>{

    const incomingRefreshToken=req.cookies.refreshToken || req.body.refreshToken;
    if(!incomingRefreshToken)
    {
        throw new ApiError(401,"Unauthorized access");
    }
try {
    

    const decodedToken=jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET)
    const user = await User.findById(decodedToken?._id);

    if(!user)
    {
        throw new ApiError(401,"Invalid refresh Token ")
    }
    if(incomingRefreshToken !== user?.refreshToken)
    {
        throw new ApiError(403,"Refresh Token is expired or used")
    }

     const options={

      httpOnly:true,
      secure:true,
  }

   const{accessToken,newRefreshToken}= await generateAccessAndRefreshTokens(user._id);


   return res
     .status(200)
     .cookie("accessToken",accessToken,options)
     .cookie("refreshToken",newRefreshToken,options)
     .json(
        new ApiResponse(
            200,
            {
                accessToken,
                refreshToken:newRefreshToken,
            },
            "Access Token Refrehed"
        )
     )
}catch (error) {
    throw new ApiError(401,error?.message || "Invalid refresh Token")
}
    

})

const changeCurrentPassword=asyncHandler(async(req,res)=>{

    try{
        const {oldPassword,newPassword}=req.body;
        const user=await User.findById(req.user?._id)
        const isPasswordCorrect=user.isPasswordCorrect(oldPassword)

        if(!isPasswordCorrect)
        {
            throw new ApiError(400,"Invalid Old Password")
        }

        user.password=newPassword;

        await user.save({validateBeforeSave:false})

       return res
             .status(200)
             .json(new ApiResponse(200,{},"Password Changed Successfully"))

    }catch(err){

        new ApiError(400,err?.message || "User Password Updation failed")
    }
})

const getCurrentUser=asyncHandler(async(req,res)=>{

    return res
    .status(200)
    .json(200,req.user,"Current User Fetched Successfully")
})



export {

    registerUser,
    loginUser,
    logOutUser,
    refreshAccessToken,
    changeCurrentPassword,
    getCurrentUser,
    verifyEmail,
    resendVerificationEmail 
  

    

} 