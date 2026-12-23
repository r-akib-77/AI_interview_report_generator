import bcrypt from "bcryptjs"

async function main(): Promise<void> {
    const password = process.argv[ 2 ]

    if (!password) {
        console.error("Usage: npm run hash-password -- \"your password\"")
        process.exit(1)
    }

    const hash = await bcrypt.hash(password, 10)
    console.log(hash)
}

void main()
