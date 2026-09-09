import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState } from 'react'

import Meta from '@/components/Meta'
import Nav from '@/components/Nav'
import Placeholder from '@/components/Placeholder'
import UploadDialog from '@/components/UploadDialog'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import useCondensedNav from '@/hooks/useCondensedNav'
import { deletePost } from '@/lib/actions'
import { SITE_URL } from '@/lib/config'
import { cloudinaryFitUrl, cloudinarySquareUrl } from '@/lib/images'
import { buildProfileRoute } from '@/lib/routes'
import { useAppState } from '@/lib/store'

export const PostScreen = () => {
  const router = useRouter()
  const { posts, users, user } = useAppState()
  const condensed = useCondensedNav()

  const [editing, setEditing] = useState(false)
  const [recycling, setRecycling] = useState(false)

  const postId = typeof router.query.id === 'string' ? router.query.id : null
  const post = (posts ?? []).find(item => String(item.id) === String(postId))
  const profile = users.find(item => item.id === post?.userId)
  const author = profile?.username || post?.username || post?.userId
  const isOwn = !!user && !!post && user.id === post.userId
  const loading = !postId || posts === null

  return (
    <>
      <Meta
        cover={post?.url}
        desc={post?.desc}
        title={author}
        url={`${SITE_URL}/post/${postId ?? ''}`}
      />

      <Nav backHref={post ? buildProfileRoute(post.userId) : '/'} condensed={condensed} />

      <div className="mx-auto w-full max-w-2xl px-4 pb-24">
        {post ? (
          <article className="relative overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="flex items-center gap-2 p-3">
              <Link
                className="size-9 overflow-hidden rounded-full border border-line"
                href={buildProfileRoute(post.userId)}
              >
                {profile?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    alt=""
                    className="size-full object-cover"
                    src={cloudinarySquareUrl(profile.url, 128)}
                  />
                ) : (
                  <span className="text-ink-faint">
                    <Icon name="user-circle" size={34} weight="fill" />
                  </span>
                )}
              </Link>
              <Link className="font-medium text-ink" href={buildProfileRoute(post.userId)}>
                @{author}
              </Link>

              {isOwn && !recycling && (
                <div className="ml-auto flex items-center gap-2">
                  <Button
                    aria-label="Edit post"
                    icon="pencil"
                    iconSize={20}
                    onClick={() => setEditing(true)}
                    variant="option"
                  />
                  <Button
                    aria-label="Delete post"
                    icon="recycle"
                    iconSize={20}
                    onClick={() => {
                      setRecycling(true)
                      void deletePost({
                        userId: post.userId,
                        postId: post.id,
                        url: post.url
                      }).then(() => router.replace(buildProfileRoute(post.userId)))
                    }}
                    variant="option"
                  />
                </div>
              )}
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={post.desc || `Post by @${author}`}
              className="w-full"
              src={cloudinaryFitUrl(post.url, 1200)}
            />

            {post.desc && <p className="p-4 text-ink-soft">{post.desc}</p>}

            {recycling && (
              <div className="absolute inset-0 flex items-center justify-center bg-surface">
                <Placeholder icon="yin-yang" spin title="Recycling" />
              </div>
            )}
          </article>
        ) : (
          <div className="rounded-2xl border border-line bg-surface">
            <Placeholder
              icon={loading ? 'yin-yang' : 'image-polaroid'}
              spin={loading}
              title={loading ? 'Balancing' : "Post doesn't exist"}
            />
          </div>
        )}
      </div>

      {editing && post && <UploadDialog onClose={() => setEditing(false)} post={post} />}
    </>
  )
}

export default PostScreen
