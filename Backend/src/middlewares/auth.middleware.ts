import type { NextFunction, Request, Response } from "express"
import jwt from "jsonwebtoken"
import { env } from "../config/env"

async function authUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    const token = req.cookies?.token as string | undefined

    if (!token) {
        res.status(401).json({ message: "Authentication required.", code: "UNAUTHORIZED" })
        return
    }

    try {
        const decoded = jwt.verify(token, env.jwtSecret)

        if (typeof decoded === "string" || !decoded.id || !decoded.username) {
            throw new Error("Invalid token payload")
        }

        req.user = {
            id: String(decoded.id),
            username: String(decoded.username),
        }

        next()
    } catch {
        res.status(401).json({ message: "Invalid or expired session. Please sign in again.", code: "INVALID_TOKEN" })
    }
}

export { authUser }
