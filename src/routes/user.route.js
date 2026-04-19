import {Router} from "express";

import {
  registerUserSchema
} from "../validators/user.validation.js";

import { validate }
from "../middlewares/validate.middleware.js";
import { registerUser } from "../controllers/user.controller.js";
import { verifyEmail } from "../controllers/user.controller.js";
import { resendVerificationEmail } from "../controllers/user.controller.js";
const router=Router();
router.route("/register").post(validate(registerUserSchema),registerUser);
router.route("/verify-email/:token").get(verifyEmail);
router.route("/resend-verification").post(resendVerificationEmail);

export default router;