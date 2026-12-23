import mongoose from "mongoose"

async function connectToDB(): Promise<void> {
    const uri = process.env.MONGODB_URI

    if (!uri) {
        console.log("MONGODB_URI is not defined. Add it to Backend/.env")
        return
    }

    try {
        await mongoose.connect(uri)
        console.log("Connected to Database")
    } catch (err) {
        console.log(err)
    }
}

export default connectToDB
