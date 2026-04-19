import Joi from "joi";


const registerUserSchema = Joi.object({

  username: Joi.string()
    .min(3)
    .max(30)
    .trim()
    .lowercase()
    .required()
    .messages({
      "string.empty": "Username is required",
      "string.min": "Username must be at least 3 characters",
      "string.max": "Username must not exceed 30 characters"
    }),

  email: Joi.string()
    .email()
    .trim()
    .lowercase()
    .required()
    .messages({
      "string.email": "Invalid email format",
      "string.empty": "Email is required"
    }),

  password: Joi.string()
    .min(8)
    .max(50)
    .pattern(
    new RegExp(
      "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$"
    )
  )
    .required()
    .messages({
      "string.min": "Password must be at least 8 characters",
      "string.empty": "Password is required",
       "string.pattern.base":
      "Password must contain uppercase, lowercase and number"
    })

});

const loginUserSchema = Joi.object({

  email: Joi.string()
    .email()
    .trim()
    .lowercase()
    .required(),

  password: Joi.string()
    .required()

});

const emailVerificationSchema = Joi.object({

  token: Joi.string()
    .required()
    .messages({
      "string.empty": "Verification token is required"
    })

});

const refreshTokenSchema = Joi.object({

  refreshToken: Joi.string()
    .required()
    .messages({
      "string.empty": "Refresh token required"
    })

});

const forgotPasswordSchema = Joi.object({

  email: Joi.string()
    .email()
    .required()

});

const resetPasswordSchema = Joi.object({

  token: Joi.string()
    .required(),

  password: Joi.string()
    .min(6)
    .max(50)
    .required()

});

export {

      registerUserSchema,
      loginUserSchema,
      emailVerificationSchema,
      refreshTokenSchema,
      forgotPasswordSchema,
      resetPasswordSchema



}