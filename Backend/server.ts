import { env } from "./src/config/env"
import app from "./src/app"

const server = app.listen(env.port, env.host, () => {
    console.log(`API listening on http://${env.host}:${env.port}`)
    console.log(`Allowed frontend origin: ${env.clientOrigin}`)
    console.log(`Local data directory: ${env.dataDir}`)
})

for (const signal of [ "SIGINT", "SIGTERM" ] as const) {
    process.on(signal, () => {
        server.close(() => process.exit(0))
    })
}
