import type { CookieOptions, Request, Response } from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { AUTH_COOKIE_MAX_AGE, AUTH_TOKEN_TTL, env } from "../config/env"
import { createUser, findUserByEmail, findUserById, findUserByUsername } from "../store/userStore"
import { AppError } from "../utils/AppError"

interface TokenUser {
    id: string
    username: string
}

interface CredentialUser extends TokenUser {
    email: string
    passwordHash: string
}

const cookieOptions: CookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: env.isProduction,
    maxAge: AUTH_COOKIE_MAX_AGE,
    path: "/",
}

function signToken(user: TokenUser): string {
    return jwt.sign({ id: user.id, username: user.username }, env.jwtSecret, { expiresIn: AUTH_TOKEN_TTL })
}

function setAuthCookie(res: Response, token: string): void {
    res.cookie("token", token, cookieOptions)
}

function ownerUser(): CredentialUser {
    return {
        id: "owner",
        username: env.authUsername,
        email: env.authUsername,
        passwordHash: env.authPasswordHash,
    }
}

function publicUser(user: TokenUser & { email?: string }) {
    return {
        id: user.id,
        username: user.username,
        email: user.email ?? user.username,
    }
}

/**
 * @description Register a new user. Disabled unless ALLOW_REGISTRATION=true.
 * @access Public
 */
export async function registerUserController(req: Request, res: Response): Promise<void> {
    if (!env.allowRegistration) {
        throw new AppError(403, "Public registration is disabled. Use the credentials provided by the project owner.", "REGISTRATION_DISABLED")
    }

    const { username, email, password } = req.body as { username: string; email: string; password: string }

    const [ existingByEmail, existingByUsername ] = await Promise.all([
        findUserByEmail(email),
        findUserByUsername(username),
    ])

    if (existingByEmail || existingByUsername || username === env.authUsername) {
        throw new AppError(400, "Account already exists with this email address or username.", "ACCOUNT_EXISTS")
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await createUser({ username, email, passwordHash })

    setAuthCookie(res, signToken(user))

    res.status(201).json({
        message: "User registered successfully",
        user: publicUser(user),
    })
}

/**
 * @description Login with the owner credential or a locally registered user.
 * @access Public
 */
export async function loginUserController(req: Request, res: Response): Promise<void> {
    const { email: identifier, password } = req.body as { email: string; password: string }

    let user: CredentialUser | undefined

    if (identifier === env.authUsername) {
        user = ownerUser()
    } else {
        const local = (await findUserByEmail(identifier)) ?? (await findUserByUsername(identifier))

        if (local) {
            user = {
                id: local.id,
                username: local.username,
                email: local.email,
                passwordHash: local.passwordHash,
            }
        }
    }

    if (!user) {
        throw new AppError(400, "Invalid credentials.", "INVALID_CREDENTIALS")
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash)

    if (!isPasswordValid) {
        throw new AppError(400, "Invalid credentials.", "INVALID_CREDENTIALS")
    }

    setAuthCookie(res, signToken(user))

    res.status(200).json({
        message: "User logged in successfully.",
        user: publicUser(user),
    })
}

/**
 * @description Clear the session cookie.
 * @access Public
 */
export function logoutUserController(_req: Request, res: Response): void {
    res.clearCookie("token", { ...cookieOptions, maxAge: undefined })
    res.status(200).json({ message: "User logged out successfully" })
}

/**
 * @description Get the currently authenticated user.
 * @access Private
 */
export async function getMeController(req: Request, res: Response): Promise<void> {
    const sessionUser = req.user

    if (!sessionUser) {
        throw new AppError(401, "Authentication required.", "UNAUTHORIZED")
    }

    if (sessionUser.id === "owner") {
        res.status(200).json({
            message: "User details fetched successfully",
            user: publicUser(ownerUser()),
        })
        return
    }

    const user = await findUserById(sessionUser.id)

    if (!user) {
        throw new AppError(401, "This account no longer exists. Please sign in again.", "USER_NOT_FOUND")
    }

    res.status(200).json({
        message: "User details fetched successfully",
        user: publicUser(user),
    })
}
