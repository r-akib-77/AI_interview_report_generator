import crypto from "node:crypto"
import path from "node:path"
import { env } from "../config/env"
import { JsonStore } from "./jsonStore"

export interface LocalUser {
    id: string
    username: string
    email: string
    passwordHash: string
}

interface UsersFile {
    users: LocalUser[]
}

const store = new JsonStore<UsersFile>(path.join(env.dataDir, "users.json"), { users: [] })

export async function findUserByUsername(username: string): Promise<LocalUser | undefined> {
    return (await store.read()).users.find((user) => user.username === username)
}

export async function findUserByEmail(email: string): Promise<LocalUser | undefined> {
    return (await store.read()).users.find((user) => user.email === email)
}

export async function findUserById(id: string): Promise<LocalUser | undefined> {
    return (await store.read()).users.find((user) => user.id === id)
}

export async function createUser(input: { username: string; email: string; passwordHash: string }): Promise<LocalUser> {
    const user: LocalUser = {
        id: crypto.randomUUID(),
        ...input,
    }

    await store.update((current) => ({ ...current, users: [ ...current.users, user ] }))
    return user
}
