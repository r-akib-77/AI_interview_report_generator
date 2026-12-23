import type { NextFunction, Request, Response } from "express"
import jwt from "jsonwebtoken"
import tokenBlacklistModel from "../models/blacklist.model"

async function authUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    const token = req.cookies?.token as string | undefined

    if (!token) {
        res.status(401).json({ message: "Token not provided." })
        return
    }

    const isTokenBlacklisted = await tokenBlacklistModel.findOne({ token })

    if (isTokenBlacklisted) {
        res.status(401).json({ message: "token is invalid" })
        return
    }

    try {
        const secret = process.env.JWT_SECRET

        if (!secret) {
            throw new Error("JWT_SECRET is not defined")
        }

        const decoded = jwt.verify(token, secret)

        if (typeof decoded === "string") {
            throw new Error("Invalid token payload")
        }

        req.user = {
            id: String(decoded.id),
            username: String(decoded.username),
        }

        next()
    } catch {
        res.status(401).json({ message: "Invalid token." })
    }
}

export { authUser }
