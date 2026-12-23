import { Router } from "express"
import * as interviewController from "../controllers/interview.controller"
import { authUser } from "../middlewares/auth.middleware"
import upload from "../middlewares/file.middleware"
import { rateLimit } from "../middlewares/security.middleware"
import { validateBody, validateParams } from "../middlewares/validate.middleware"
import { createInterviewReportSchema, interviewIdParamSchema, interviewReportIdParamSchema } from "../validation/schemas"

const interviewRouter = Router()

const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    message: "Too many AI requests. Wait a few minutes and try again.",
})

/**
 * @route POST /api/interview/
 * @description generate a new interview report from self description, resume PDF and job description.
 * @access private
 */
interviewRouter.post(
    "/",
    authUser,
    aiLimiter,
    upload.single("resume"),
    validateBody(createInterviewReportSchema),
    interviewController.generateInterviewReportController,
)

/**
 * @route GET /api/interview/report/:interviewId
 * @description get an interview report by id.
 * @access private
 */
interviewRouter.get(
    "/report/:interviewId",
    authUser,
    validateParams(interviewIdParamSchema),
    interviewController.getInterviewReportByIdController,
)

/**
 * @route GET /api/interview/
 * @description get all interview reports of the logged in user.
 * @access private
 */
interviewRouter.get("/", authUser, interviewController.getAllInterviewReportsController)

/**
 * @route POST /api/interview/resume/pdf/:interviewReportId
 * @description generate a resume PDF from a stored report.
 * @access private
 */
interviewRouter.post(
    "/resume/pdf/:interviewReportId",
    authUser,
    aiLimiter,
    validateParams(interviewReportIdParamSchema),
    interviewController.generateResumePdfController,
)

export default interviewRouter
