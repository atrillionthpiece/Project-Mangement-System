import {Router} from "express";
import { registeruser } from "../controller/auth.controller.js";
import { validate } from "../middleware/validator.middleware.js";
import {userRegistrationVlidator, userLoginValidator,forgotPasswordValidator,resetPasswordValidator, userChangeCurrentPasswordValidator} from "../validators/index.js"
import { login } from "../controller/auth.controller.js";
import  {logoutUser, getcurrentuser, changeCurrentPassword}  from "../controller/auth.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { verifyEmail } from "../controller/auth.controller.js";
import { refreshAccessToken } from "../controller/auth.controller.js";
import { forgotPasswordRequest ,resetForgotPassword, resendemailverification} from "../controller/auth.controller.js";
const router = Router();



router.route("/register").post(userRegistrationVlidator(), validate, registeruser);
router.route("/login").post(userLoginValidator(), validate, login);
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/verify-email/:verificationToken").get(verifyEmail);
router.route("/refresh-token").post(refreshAccessToken);
router
  .route("/forgot-password")
  .post(forgotPasswordValidator(), validate, forgotPasswordRequest);
router
  .route("/reset-password/:resetToken")
  .post(resetPasswordValidator(), validate, resetForgotPassword);

//secure routes
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/current-user").post(verifyJWT, getcurrentuser);
router
  .route("/change-password")
  .post(
    verifyJWT,
    userChangeCurrentPasswordValidator(),
    validate,
    changeCurrentPassword,
  );
router
  .route("/resend-email-verification")
  .post(verifyJWT, resendemailverification);
export default router;