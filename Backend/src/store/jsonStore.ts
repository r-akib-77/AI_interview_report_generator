import fs from "node:fs/promises"
import path from "node:path"

/**
 * Tiny JSON file store with atomic writes and a per-instance write queue.
 * Used instead of a database so a local installation keeps all state in Backend/.data.
 */
export class JsonStore<T> {
    private queue: Promise<unknown> = Promise.resolve()

    constructor(
        private readonly filePath: string,
        private readonly defaultValue: T,
    ) {}

    async read(): Promise<T> {
        try {
            const raw = await fs.readFile(this.filePath, "utf8")
            return JSON.parse(raw) as T
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code === "ENOENT") {
                return this.defaultValue
            }

            throw error
        }
    }

    async write(value: T): Promise<void> {
        await fs.mkdir(path.dirname(this.filePath), { recursive: true })

        const tempPath = `${this.filePath}.${process.pid}.tmp`
        await fs.writeFile(tempPath, JSON.stringify(value, null, 2), { mode: 0o600 })
        await fs.rename(tempPath, this.filePath)

        // Best effort: not meaningful on every platform (e.g. Windows), so ignore failures.
        await fs.chmod(this.filePath, 0o600).catch(() => {})
    }

    update(updater: (current: T) => T): Promise<T> {
        const run = this.queue.then(async () => {
            const next = updater(await this.read())
            await this.write(next)
            return next
        })

        this.queue = run.catch(() => {})
        return run
    }
}
