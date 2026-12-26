export const config = {
  storage: {
    provider: process.env.storageProvider || 'cloudinary',
    apiUrl:
      process.env.storageApiUrl ||
      'https://atunicorn-storage.social-posts-pinata.workers.dev'
  },
  firebase: {
    apiKey: 'AIzaSyDlYnz7SakCLC_xZsfyVWkRau-B9_LfdXo',
    authDomain: 'unicorn.edgarasneverdauskas.com',
    projectId: 'unicorn-ee877',
    storageBucket: 'unicorn-ee877.appspot.com',
    appId: '1:741151279266:web:fdbbd6f71a54a7d712effb',
    databaseURL: 'https://unicorn-ee877-default-rtdb.firebaseio.com/'
  }
} as const

export const SITE_URL = 'https://unicorn.edgarasneverdauskas.com'

/** Client-side upload limits, matching the ones the Worker enforces. */
export const UPLOAD_LIMITS = {
  image: 7 * 1024 * 1024,
  gif: 2 * 1024 * 1024,
  /** Longest edge after the browser-side resize. */
  maxEdge: 1280,
  quality: 75
} as const

export const USERNAME_PATTERN = /^[a-z0-9]{3,15}$/
export const RESERVED_USERNAMES = ['unicorn']

export const EMAIL_PATTERN =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/

/** At least one lowercase, one uppercase and one digit, 8-32 characters. */
export const PASSWORD_PATTERN = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,32}$/
