import { getApp, getApps, initializeApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getDatabase, type Database } from 'firebase/database'

import { config } from './config'

const app = () => (getApps().length ? getApp() : initializeApp(config.firebase))

export const auth = (): Auth => getAuth(app())

export const db = (): Database => getDatabase(app())
