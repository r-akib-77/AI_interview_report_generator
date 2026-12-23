import type { NextFunction, Request, Response } from "express"
import multer from "multer"
import { ZodError } from "zod"
import { AppError } from "../utils/AppError"

export function notFoundHandler(req: Request, res: Response): void {
    res.status(404).json({
        message: `Route ${req.method} ${req.originalUrl} not found`,
        code: "NOT_FOUND",
    })
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            message: err.message,
            ...(err.code ? { code: err.code } : {}),
        })
        return
    }

    if (err instanceof ZodError) {
        res.status(400).json({
            message: "Invalid request data",
            code: "VALIDATION_ERROR",
            issues: err.issues.map((issue) => ({
                path: issue.path.join("."),
                message: issue.message,
            })),
        })
        return
    }

    if (err instanceof multer.MulterError) {
        res.status(err.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({
            message: err.code === "LIMIT_FILE_SIZE"
                ? "The uploaded file is too large (maximum 3 MB)."
                : err.message,
            code: err.code,
        })
        return
    }

    if (err instanceof SyntaxError && "body" in err) {
        res.status(400).json({ message: "Malformed JSON body", code: "INVALID_JSON" })
        return
    }

    if (err instanceof Error && "type" in err && err.type === "entity.too.large") {
        res.status(413).json({ message: "Request body is too large", code: "PAYLOAD_TOO_LARGE" })
        return
    }

    // Log server-side only; never leak stacks or request bodies (they may contain secrets).
    console.error("[unhandled]", err instanceof Error ? `${err.name}: ${err.message}` : err)

    res.status(500).json({ message: "Internal server error", code: "INTERNAL_ERROR" })
}
