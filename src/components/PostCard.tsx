import Link from 'next/link'
import { useState } from 'react'

import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import { cloudinaryFeedUrl, cloudinarySquareUrl } from '@/lib/images'
import { buildPostRoute, buildProfileRoute } from '@/lib/routes'
import type { Post, Profile } from '@/lib/types'

interface PostCardProps {
  post: Post
  profile?: Profile
  /** The feed shows who posted; a profile page already says so. */
  showAuthor?: boolean
  onEdit?: () => void
  onDelete?: () => void
  deleting?: boolean
}

export const PostCard = ({
  post,
  profile,
  showAuthor = false,
  onEdit,
  onDelete,
  deleting
}: PostCardProps) => {
  const [revealed, setRevealed] = useState(false)
  const [showName, setShowName] = useState(false)
  const author = profile?.username || post.username || post.userId
  const avatar = profile?.url || post.avatar || ''

  return (
    <article className="relative overflow-hidden rounded-2xl border border-line bg-surface">
      {showAuthor && (
        <div className="absolute left-2 top-2 z-10 flex items-center">
          {/* Tapping the avatar reveals the name, the way it works today. */}
          <button
            aria-expanded={showName}
            aria-label={`Show profile for @${author}`}
            className="z-10 size-12 cursor-pointer overflow-hidden rounded-full border-2 border-line bg-surface"
            onClick={() => setShowName(current => !current)}
            type="button"
          >
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt="" className="size-full object-cover" src={cloudinarySquareUrl(avatar, 128)} />
            ) : (
              <span className="flex size-full items-center justify-center text-ink-faint">
                <Icon name="user-circle" size={44} weight="fill" />
              </span>
            )}
          </button>

          {showName && (
            <Link
              className="-ml-7 rounded-full border border-line bg-surface/90 py-1.5 pl-9 pr-4 font-medium text-ink backdrop-blur"
              href={buildProfileRoute(post.userId)}
            >
              @{author}
            </Link>
          )}
        </div>
      )}

      {(onEdit || onDelete) && (
        <div className="absolute right-2 top-2 z-10 flex items-center gap-2">
          {onEdit && (
            <Button aria-label="Edit post" icon="pencil" iconSize={18} onClick={onEdit} variant="option" />
          )}
          {onDelete && (
            <Button
              aria-label="Delete post"
              icon="recycle"
              iconSize={18}
              onClick={onDelete}
              variant="option"
            />
          )}
        </div>
      )}

      <Link
        aria-label={
          post.nsfw && !revealed
            ? `View NSFW post by @${author}`
            : `View post by @${author}${post.desc ? `: ${post.desc}` : ''}`
        }
        className="block aspect-square w-full"
        href={buildPostRoute(post.id)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt={post.desc || `Post by @${author}`}
          className="size-full object-cover"
          loading="lazy"
          src={cloudinaryFeedUrl(post.url, 760)}
        />
      </Link>

      {(deleting || (post.nsfw && !revealed)) && (
        <button
          aria-label={deleting ? 'Recycling' : 'Reveal NSFW post'}
          className="absolute inset-0 z-[5] flex cursor-pointer flex-col items-center justify-center gap-2 bg-surface text-ink-faint"
          onClick={() => setRevealed(true)}
          type="button"
        >
          <Icon name={deleting ? 'yin-yang' : 'eye-slash'} size={80} spin={deleting} />
          <span className="font-medium">{deleting ? 'Recycling' : 'NSFW'}</span>
        </button>
      )}
    </article>
  )
}

export default PostCard
