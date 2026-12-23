import type { NextFunction, Request, RequestHandler, Response } from "express"

/** Minimal security headers - an API-only backend does not need a full CSP. */
export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
    res.setHeader("X-Content-Type-Options", "nosniff")
    res.setHeader("X-Frame-Options", "DENY")
    res.setHeader("Referrer-Policy", "no-referrer")
    next()
}

interface RateLimitOptions {
    windowMs: number
    max: number
    message: string
}

/** Small in-memory fixed-window limiter, enough for a single local installation. */
export function rateLimit({ windowMs, max, message }: RateLimitOptions): RequestHandler {
    const hits = new Map<string, { count: number, resetAt: number }>()

    return (req, res, next) => {
        const now = Date.now()

        if (hits.size > 1000) {
            for (const [ key, entry ] of hits) {
                if (entry.resetAt <= now) hits.delete(key)
            }
        }

        const key = req.ip ?? "unknown"
        const entry = hits.get(key)

        if (!entry || entry.resetAt <= now) {
            hits.set(key, { count: 1, resetAt: now + windowMs })
            next()
            return
        }

        entry.count += 1

        if (entry.count > max) {
            res.status(429).json({ message, code: "RATE_LIMITED" })
            return
        }

        next()
    }
}
