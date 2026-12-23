import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
import { env } from "./config/env"
import authRouter from "./routes/auth.routes"
import geminiRouter from "./routes/gemini.routes"
import interviewRouter from "./routes/interview.routes"
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware"
import { securityHeaders } from "./middlewares/security.middleware"

const app = express()

app.disable("x-powered-by")
app.use(securityHeaders)
app.use(express.json({ limit: "1mb" }))
app.use(cookieParser())
app.use(cors({
    origin: env.clientOrigin,
    credentials: true,
}))

app.use("/api/auth", authRouter)
app.use("/api/gemini", geminiRouter)
app.use("/api/interview", interviewRouter)

app.use(notFoundHandler)
app.use(errorHandler)

export default app
