import {user} from "../models/user.model.js";
import ApiResponse  from "../utils/apiresponse.js";
import  {ApiError}  from "../utils/api-error.js";
import asynchandler from "../utils/asynchandler.js";
import {sendEmail} from "../utils/mail.js";
import {emailVerifyMailgenCon} from "../utils/mail.js"
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const registeruser = asynchandler(async (req,res) => {
    const {email, username, password, role} = req.body;

    const existeduser = await user.findOne({
        $or: [{username}, {email}],
    });

    if(existeduser) {
        throw new ApiError(409, "user with this email or username already exist", [])
    }

    const User= await user.create({
        email,
        password,
        username,
        isemailverified: false,
    })

    const {unhashedtoken, hashedtoken, tokenexpiry} = User.generateTemporaryTokens();

    User.emailverificationtoken = hashedtoken;
    User.emailverificationexpiry = tokenexpiry;

    await User.save({validateBeforeSave : false});

    await sendEmail({
    email: User?.email,
    subject: "Please verify your email",
    mailgenContent: emailVerifyMailgenCon(
      User.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unhashedtoken}`,
    ),
    });

    const createdUser = await user.findById(User._id).select(
        "-password -refreshtoken -emailverificationtoken -emailverificationexpiry"
    )

    if (!createdUser) {
        throw new ApiError(500, "something went wrong while registering the user", [])
    }

    return res
    .status(200)
    .json(new ApiResponse(
        200,
        {user: createdUser},
        "user registered successfully and verification email is sent successfully",
    ),
 );
});

const login = asynchandler(async (req, res) => {
  const { email, password, username } = req.body;

 

  if (!email) {
    throw new ApiError(400, " email is required");
  }

  const User = await user.findOne({
      $or: [{ email }, { username }],
    }).select("+password");

  if (!User) {
    throw new ApiError(400, "User does not exists");
  }

  const isPasswordValid = await User.ispasswordcorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(400, "Invalid credentials");
  }

  const accessToken = User.generateAccessToken();
  const refreshToken = User.generateRefreshToken();
  User.refreshtoken = refreshToken;
  await User.save({ validateBeforeSave: false });

  const loggedInUser = await user.findById(User._id).select(
    "-password -refreshtoken -emailverificationtoken -emailverificationexpiry",
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "User logged in successfully",
      ),
    );
});

const logoutUser = asynchandler(async (req,res) => {
  await user.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refreshtoken: "",
      },
    },
    {
      new: true,
    },
  );
  const options = {
    httpOnly: true,
    secure: true,
  };
  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged out"));
});

const getcurrentuser = asynchandler(async (req,res)=>{
  return res
    .status(200)
    .json(new ApiResponse(200, {user: req.user}, "current user fetched successfully"));
});

const verifyEmail = asynchandler(async (req, res) => {
  const {emailverificationtoken} = req.params;

  if(!emailverificationtoken) {
    throw new ApiError(400, "Invalid email verification token");
  }

   let hashedToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  const User = await user.findOne({
      emailverificationtoken: hashedToken,
      emailverificationexpiry: { $gt: Date.now() },
    });
  
  if (!User) {
    throw new ApiError(400, "Token is invalid or expired");
  }

  User.emailverificationtoken = undefined;
  User.emailverificationexpiry = undefined;

  User.isemailverified = true;
  await User.save({ validateBeforeSave: false });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        isemailverified: true,
      },
      "Email is verified",
    ),
  );
});

const resendemailverification = asynchandler (async (req, res) =>{
  const User = await user.findById(req.user?._id);

  if (!User) {
    throw new ApiError(404, "User does not exist");
  }
  if (User.isemailverified) {
    throw new ApiError(409, "Email is already verified");
  }

  const { unHashedToken, hashedToken, tokenExpiry } =
    User.generateTemporaryToken();

  User.emailverificationtoken = hashedToken;
  User.emailverificationexpiry = tokenExpiry;

  await User.save({ validateBeforeSave: false });

  await sendEmail({
    email: User?.email,
    subject: "Please verify your email",
    mailgenContent: emailVerifyMailgenCon(
      User.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`,
    ),
});
});

const refreshAccessToken = asynchandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies.refreshToken || req.body.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized access");
  }

  try {
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET,
    );

    const User = await user.findById(decodedToken?._id);
    if (!User) {
      throw new ApiError(401, "Invalid refresh token");
    }

    if (incomingRefreshToken !== User?.refreshToken) {
      throw new ApiError(401, "Refresh token in expired");
    }

    const options = {
      httpOnly: true,
      secure: true,
    };

    const { accessToken, refreshToken: newRefreshToken } =
      await generateAccessAndRefreshTokens(User._id);

    User.refreshToken = newRefreshToken;
    await User.save();

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", newRefreshToken, options)
      .json(
        new ApiResponse(
          200,
          { accessToken, refreshToken: newRefreshToken },
          "Access token refreshed",
        ),
      );
  } catch (error) {
    throw new ApiError(401, "Invalid refresh token");
  }
});

const forgotPasswordRequest = asynchandler(async (req, res) => {
  const { email } = req.body;

  const User = await user.findOne({ email });

  if (!User) {
    throw new ApiError(404, "User does not exists", []);
  }

  const { unHashedToken, hashedToken, tokenExpiry } =
    User.generateTemporaryToken();

  User.forgotPasswordToken = hashedToken;
  User.forgotPasswordExpiry = tokenExpiry;

  await User.save({ validateBeforeSave: false });

  await sendEmail({
    email: User?.email,
    subject: "Password reset request",
    mailgenContent: forgotPasswordMailgenContent(
      User.username,
      `${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${unHashedToken}`,
    ),
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {},
        "Password reset mail has been sent on your mail id",
      ),
    );
});

const resetForgotPassword = asynchandler(async (req, res) => {
  const { resetToken } = req.params;
  const { newPassword } = req.body;

  let hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  const User = await user.findOne({
    forgotPasswordToken: hashedToken,
    forgotPasswordExpiry: { $gt: Date.now() },
  });

  if (!User) {
    throw new ApiError(489, "Token is invalid or expired");
  }

  User.forgotPasswordExpiry = undefined;
  User.forgotPasswordToken = undefined;

  User.password = newPassword;
  await User.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password reset successfully"));
});

const changeCurrentPassword = asynchandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  const User = await user.findById(req.user?._id);

  const isPasswordValid = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordValid) {
    throw new ApiError(400, "Invalid old Password");
  }

  User.password = newPassword;
  await User.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed successfully"));
});

export {registeruser, login, logoutUser, getcurrentuser, verifyEmail, resendemailverification, refreshAccessToken, forgotPasswordRequest, resetForgotPassword, changeCurrentPassword};


