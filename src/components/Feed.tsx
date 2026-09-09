import { useEffect, useRef, useState, type ReactNode } from 'react'

import type { Post } from '@/lib/types'

const PAGE = 12

interface FeedProps {
  posts: Post[]
  renderPost: (post: Post) => ReactNode
  empty: ReactNode
}

/**
 * The old FlatList windowed a list the app had already loaded in full, which is
 * what "loading on scroll" meant here. This does the same with a sentinel: render
 * a page, and render another when the bottom comes into view.
 */
export const Feed = ({ posts, renderPost, empty }: FeedProps) => {
  const [visible, setVisible] = useState(PAGE)
  const [countAtReset, setCountAtReset] = useState(posts.length)
  const sentinel = useRef<HTMLDivElement | null>(null)

  // A different list means start from the first page again. Adjusting during
  // render is the documented alternative to a reset effect.
  if (countAtReset !== posts.length) {
    setCountAtReset(posts.length)
    setVisible(PAGE)
  }

  useEffect(() => {
    const node = sentinel.current
    if (!node || visible >= posts.length) return

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setVisible(current => Math.min(current + PAGE, posts.length))
        }
      },
      { rootMargin: '600px 0px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [visible, posts.length])

  if (!posts.length) {
    return <div className="mx-auto w-full max-w-5xl px-4 pb-24">{empty}</div>
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-24">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.slice(0, visible).map(post => (
          <div key={post.id}>{renderPost(post)}</div>
        ))}
      </div>
      <div aria-hidden className="h-px w-full" ref={sentinel} />
    </div>
  )
}

export default Feed
