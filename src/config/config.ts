import { loadEnvFile } from 'node:process'
loadEnvFile()

export const PORT = process.env.PORT
export const NODE_ENV = process.env.NODE_ENV
export const POSTGRES_USER = process.env.POSTGRES_USER
export const POSTGRES_PASSWORD = process.env.POSTGRES_PASSWORD
export const POSTGRES_DB = process.env.POSTGRES_DB
export const POSTGRES_PORT = process.env.POSTGRES_PORT
export const POSTGRES_HOST = process.env.POSTGRES_HOST
export const JWT_SECRET = process.env.JWT_SECRET
export const POSTGRES_URL = `postgres://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}`
export const STATIC_URL = process.env.STATIC_URL
