import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User as FirebaseUser
} from 'firebase/auth'
import { off, onValue, ref, remove, update } from 'firebase/database'
import Compress from 'react-image-file-resizer'

import {
  EMAIL_PATTERN,
  PASSWORD_PATTERN,
  RESERVED_USERNAMES,
  UPLOAD_LIMITS,
  USERNAME_PATTERN,
  config
} from './config'
import { auth, db } from './firebase'
import { isCloudinaryUrl } from './images'
import { notify, getState, setState } from './store'
import type { Post, PostDraft, Profile, User } from './types'

const storageEndpoint = () => (config.storage.apiUrl || '').replace(/\/$/, '')

const message = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback

const idToken = async () => {
  const current = auth().currentUser
  const token = current && (await current.getIdToken())
  if (!token) throw new Error('Please login first')
  return token
}

const mergeUser = (account: FirebaseUser, profiles: Profile[]): User => {
  const profile = profiles.find(item => item.id === account.uid)
  return {
    id: account.uid,
    email: account.email,
    name: account.displayName,
    photo: account.photoURL,
    approved: profile?.approved === true,
    username: profile?.username,
    url: profile?.url,
    about: profile?.about
  }
}

/**
 * Subscribes to posts, profiles and auth. Returns the teardown.
 *
 * Posts arrive as `posts/<uid>/<postId>`, so the two levels are flattened into
 * one list, newest first.
 */
export const init = () => {
  const database = db()
  const authentication = auth()
  const postsRef = ref(database, 'posts')
  const usersRef = ref(database, 'users')

  let active = true
  let markAuthReady: () => void = () => {}
  const authReady = new Promise<void>(resolve => {
    markAuthReady = resolve
  })

  const handlePosts = onValue(postsRef, snapshot => {
    const value = snapshot.val() as Record<string, Record<string, Post>> | null
    const posts = value
      ? Object.values(value)
          .reduce<Post[]>((all, byUser) => all.concat(Object.values(byUser)), [])
          .sort((a, b) => b.id - a.id)
      : []
    setState({ posts })
  })

  const handleUsers = onValue(usersRef, async snapshot => {
    const value = snapshot.val() as Record<string, Profile> | null
    const users = value ? Object.values(value) : []

    await authReady
    if (!active) return

    const account = authentication.currentUser
    setState({
      users,
      ready: true,
      user: account ? mergeUser(account, users) : null
    })
  })

  const stopAuth = onAuthStateChanged(authentication, account => {
    markAuthReady()
    if (!active) return

    // An unverified address is not a session: sign it straight back out.
    if (account && !account.emailVerified) {
      void firebaseSignOut(authentication)
      return
    }

    setState({ user: account ? mergeUser(account, getState().users) : null })
  })

  return () => {
    active = false
    off(postsRef, 'value', handlePosts)
    off(usersRef, 'value', handleUsers)
    stopAuth()
  }
}

export const signUp = async (email: string, password: string) => {
  if (!EMAIL_PATTERN.test(email)) {
    notify({ type: 'auth', message: 'Please check if your email is written correctly' }, 'error')
    return false
  }
  if (!PASSWORD_PATTERN.test(password)) {
    notify(
      {
        type: 'auth',
        message:
          'Password is not strong enough (it should contain at least one capital letter and number)'
      },
      'error'
    )
    return false
  }

  try {
    const credential = await createUserWithEmailAndPassword(auth(), email, password)
    await sendEmailVerification(credential.user)
    notify({
      type: 'register',
      message: 'Congratulations! We sent you an email, please verify and log in'
    })
    return true
  } catch (error) {
    const code = (error as { code?: string })?.code
    notify(
      {
        type: 'auth',
        message:
          code === 'auth/email-already-in-use'
            ? 'This email is used by another unicorn'
            : message(error, 'Could not create the account')
      },
      'error'
    )
    return false
  }
}

export const signIn = async (email: string, password: string) => {
  if (!EMAIL_PATTERN.test(email)) {
    notify({ type: 'auth', message: 'Please check if your email is written correctly' }, 'error')
    return false
  }

  try {
    const credential = await signInWithEmailAndPassword(auth(), email, password)

    if (!credential.user.emailVerified) {
      notify(
        {
          type: 'auth',
          message:
            "Please verify your email and try again (if you don't see an email, check spam folder)"
        },
        'error'
      )
      return false
    }

    notify({ message: 'Done! You successfully logged in' })
    return true
  } catch (error) {
    const code = (error as { code?: string })?.code
    const text =
      code === 'auth/user-not-found'
        ? 'There is no unicorn with this email'
        : code === 'auth/wrong-password' || code === 'auth/invalid-credential'
          ? 'Password incorrect. Try again or reset your password'
          : code === 'auth/too-many-requests'
            ? 'You entered wrong password too many times, please take some time to remember'
            : message(error, 'Could not sign you in')

    notify({ type: 'auth', message: text }, 'error')
    return false
  }
}

export const resetPassword = async (email: string) => {
  if (!EMAIL_PATTERN.test(email)) {
    notify({ type: 'auth', message: 'Please check if your email is written correctly' }, 'error')
    return false
  }

  try {
    await sendPasswordResetEmail(auth(), email)
    notify({ message: 'Please check your email and follow the link to reset your password' })
    return true
  } catch (error) {
    notify({ type: 'auth', message: message(error, 'Could not send the email') }, 'error')
    return false
  }
}

export const signOut = async () => {
  await firebaseSignOut(auth())
  setState({ user: null })
  notify({ message: 'Done! You successfully logged out' })
}

const resizeImage = (file: File) =>
  new Promise<File>(resolve => {
    Compress.imageFileResizer(
      file,
      UPLOAD_LIMITS.maxEdge,
      UPLOAD_LIMITS.maxEdge,
      'JPEG',
      UPLOAD_LIMITS.quality,
      0,
      resized => resolve(resized as File),
      'file'
    )
  })

/**
 * Uploads through the Cloudflare Worker, which checks the Firebase token and
 * re-reads `approved` before it signs anything at Cloudinary.
 */
export const uploadImage = async (file: File, kind: 'post' | 'profile') => {
  setState({ uploading: kind })

  try {
    if (!file?.type?.includes('image/')) throw new Error('File that you are uploading is not an image')

    const isGif = file.type.includes('image/gif')
    if (!isGif && file.size >= UPLOAD_LIMITS.image) {
      throw new Error('File size is too big (maximum size: 7MB)')
    }
    if (isGif && file.size >= UPLOAD_LIMITS.gif) {
      throw new Error('GIF size is too big (maximum size: 2MB)')
    }

    const payload = isGif ? file : await resizeImage(file)
    const form = new FormData()
    form.append('file', payload)
    form.append('kind', kind)

    const response = await fetch(`${storageEndpoint()}/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await idToken()}` },
      body: form
    })

    const body = (await response.json().catch(() => ({}))) as { url?: string; error?: string }
    if (!response.ok) throw new Error(body.error || 'Unable to upload image')
    if (!body.url) throw new Error('Storage upload did not return a URL')

    setState({ uploading: null })
    return body.url
  } catch (error) {
    setState({ uploading: null })
    notify({ type: 'upload', message: message(error, 'Could not upload the image') }, 'error')
    return null
  }
}

const deleteImage = async (url: string) => {
  const response = await fetch(`${storageEndpoint()}/delete`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${await idToken()}`,
      'content-type': 'application/json'
    },
    body: JSON.stringify({ url })
  })

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error || 'Unable to delete image')
  }
}

export const savePost = async (draft: PostDraft) => {
  const { user } = getState()
  if (!user) {
    notify({ type: 'post', message: 'Please Login Before Posting' }, 'error')
    return false
  }

  const id = draft.id || Date.now()

  try {
    await update(ref(db(), ['posts', user.id, id].join('/')), {
      id,
      userId: user.id,
      updated: Date.now(),
      username: user.username || user.id,
      avatar: user.url || null,
      url: draft.url,
      desc: draft.desc,
      nsfw: draft.nsfw || false
    })

    notify({
      message: draft.id
        ? 'Done! You successfully updated post'
        : 'Done! You successfully uploaded a new image'
    })
    return true
  } catch (error) {
    notify({ type: 'post', message: message(error, 'Could not save the post') }, 'error')
    return false
  }
}

export const deletePost = async (post: { userId: string; postId: number; url?: string }) => {
  try {
    await remove(ref(db(), `posts/${post.userId}/${post.postId}/`))
    if (post.url && isCloudinaryUrl(post.url)) await deleteImage(post.url)
    notify({ message: 'Done! Your image was successfully removed' })
    return true
  } catch (error) {
    notify({ type: 'post', message: message(error, 'Could not remove the post') }, 'error')
    return false
  }
}

/**
 * Writes to `users/<uid>`, and claims `usernames/<name>` in the same update so
 * the uniqueness index and the profile cannot drift apart. `approved` is never
 * sent from here - the database rules reject an account approving itself.
 */
export const saveProfile = async (data: Partial<Pick<Profile, 'username' | 'url' | 'about'>>) => {
  const { user, users } = getState()
  if (!user) return null

  const hasUsername = Object.prototype.hasOwnProperty.call(data, 'username')
  const nextUsername = data.username
  const usernameChanged = hasUsername && nextUsername !== user.username

  try {
    if (hasUsername && (!nextUsername || !USERNAME_PATTERN.test(nextUsername))) {
      throw new Error(
        'Username should have only lowercase letters, numbers, no spaces and 3 - 15 characters long'
      )
    }

    if (
      usernameChanged &&
      nextUsername &&
      (RESERVED_USERNAMES.includes(nextUsername) ||
        users.some(profile => profile.username === nextUsername))
    ) {
      throw new Error('Username already taken')
    }

    const existing = users.find(profile => profile.id === user.id)
    const profile: Record<string, unknown> = {
      id: user.id,
      updated: Date.now(),
      ...data,
      approved: existing?.approved === true
    }

    const updates = Object.entries(profile).reduce<Record<string, unknown>>(
      (result, [field, value]) => {
        if (value !== undefined) result[`users/${user.id}/${field}`] = value
        return result
      },
      {}
    )

    if (usernameChanged && nextUsername) {
      updates[`usernames/${nextUsername}`] = user.id
      if (user.username) updates[`usernames/${user.username}`] = null
    }

    await update(ref(db()), updates)
    notify({ message: 'Done! Your profile was successfully updated' })
    return nextUsername ?? null
  } catch (error) {
    const raw = `${(error as { code?: string })?.code ?? ''} ${message(error, '')}`
    const taken = usernameChanged && /permission[-_ ]denied/i.test(raw)
    notify(
      { type: 'username', message: taken ? 'Username already taken' : message(error, 'Could not save') },
      'error'
    )
    return null
  }
}
