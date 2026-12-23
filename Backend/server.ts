import "dotenv/config"
import app from "./src/app"
import connectToDB from "./src/config/database"

connectToDB()

const PORT = 3000

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})
