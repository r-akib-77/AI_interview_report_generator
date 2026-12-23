import { Router } from "express"
import * as geminiController from "../controllers/gemini.controller"
import { authUser } from "../middlewares/auth.middleware"
import { validateBody } from "../middlewares/validate.middleware"
import { geminiKeySchema } from "../validation/schemas"

const geminiRouter = Router()

geminiRouter.use(authUser)

/**
 * @route GET /api/gemini/status
 * @description whether a Gemini key is configured (masked)
 */
geminiRouter.get("/status", geminiController.getGeminiStatusController)

/**
 * @route PUT /api/gemini/key
 * @description validate and save a Gemini API key
 */
geminiRouter.put("/key", validateBody(geminiKeySchema), geminiController.saveGeminiKeyController)

/**
 * @route POST /api/gemini/validate
 * @description re-validate the stored key
 */
geminiRouter.post("/validate", geminiController.validateStoredGeminiKeyController)

/**
 * @route DELETE /api/gemini/key
 * @description remove the stored key
 */
geminiRouter.delete("/key", geminiController.deleteGeminiKeyController)

export default geminiRouter
