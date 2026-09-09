export type ThemeMode = 'light' | 'dark'

/** A row under `users/<uid>` in the Realtime Database. */
export interface Profile {
  id: string
  /** Set by hand in the database. Gates posting, in the rules and in the Worker. */
  approved: boolean
  username?: string
  /** Avatar, a Cloudinary delivery URL. */
  url?: string
  /** Markdown. */
  about?: string
  updated?: number
}

/** A row under `posts/<uid>/<postId>`. */
export interface Post {
  id: number
  userId: string
  username: string
  url: string
  desc: string
  nsfw: boolean
  avatar?: string | null
  updated: number
}

/** The signed-in account, merged with its profile row. */
export interface User extends Partial<Profile> {
  id: string
  email: string | null
  name: string | null
  photo: string | null
  approved: boolean
}

export type NoticeType = 'auth' | 'post' | 'upload' | 'username' | 'register' | 'info'

export interface Notice {
  message: string
  type?: NoticeType
}

export interface AppState {
  ready: boolean
  user: User | null
  users: Profile[]
  posts: Post[] | null
  uploading: 'post' | 'profile' | null
  error: Notice | null
  success: Notice | null
}

export interface PostDraft {
  id?: number
  url: string
  desc: string | null
  nsfw: boolean
}
