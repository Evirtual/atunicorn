import type { Post } from './types'

/** The feed's search: username or description, case-insensitive. */
export const matchesSearch = (post: Post, query: string) => {
  const needle = query.trim().toLowerCase()
  if (!needle) return true

  return (
    (post.username || '').toLowerCase().includes(needle) ||
    (post.desc || '').toLowerCase().includes(needle)
  )
}

export const filterPosts = (posts: Post[] | null, query: string) =>
  (posts ?? []).filter(post => matchesSearch(post, query))

export const postsByAuthor = (posts: Post[] | null, userId: string | null) =>
  (posts ?? []).filter(post => post.userId === userId)

/**
 * Flattens `posts/<uid>/<postId>` into one list, newest first. Kept here rather
 * than inline in the subscription so the shape can be tested without Firebase.
 */
export const flattenPosts = (value: Record<string, Record<string, Post>> | null): Post[] =>
  value
    ? Object.values(value)
        .reduce<Post[]>((all, byUser) => all.concat(Object.values(byUser)), [])
        .sort((a, b) => b.id - a.id)
    : []
