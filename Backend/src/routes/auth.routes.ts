import { Router } from "express"
import * as authController from "../controllers/auth.controller"
import { authUser } from "../middlewares/auth.middleware"
import { rateLimit } from "../middlewares/security.middleware"
import { validateBody } from "../middlewares/validate.middleware"
import { loginSchema, registerSchema } from "../validation/schemas"

const authRouter = Router()

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: "Too many authentication attempts. Try again in 15 minutes.",
})

/**
 * @route POST /api/auth/register
 * @description Register a new user (disabled unless ALLOW_REGISTRATION=true)
 * @access Public
 */
authRouter.post("/register", authLimiter, validateBody(registerSchema), authController.registerUserController)

/**
 * @route POST /api/auth/login
 * @description login with the owner credential or a local user
 * @access Public
 */
authRouter.post("/login", authLimiter, validateBody(loginSchema), authController.loginUserController)

/**
 * @route GET /api/auth/logout
 * @description clear the session cookie
 * @access Public
 */
authRouter.get("/logout", authController.logoutUserController)

/**
 * @route GET /api/auth/get-me
 * @description get the current logged in user details
 * @access Private
 */
authRouter.get("/get-me", authUser, authController.getMeController)

export default authRouter
