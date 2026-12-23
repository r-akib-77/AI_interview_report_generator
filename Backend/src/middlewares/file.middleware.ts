import multer from "multer"
import { AppError } from "../utils/AppError"

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 3 * 1024 * 1024, // 3 MB
    },
    fileFilter: (_req, file, callback) => {
        const isPdf = file.mimetype === "application/pdf" || file.originalname.toLowerCase().endsWith(".pdf")

        if (!isPdf) {
            callback(new AppError(400, "Only PDF files are accepted for the resume upload.", "INVALID_FILE_TYPE"))
            return
        }

        callback(null, true)
    },
})

export default upload
