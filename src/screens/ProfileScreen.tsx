import { useRouter } from 'next/router'
import { useState } from 'react'

import Feed from '@/components/Feed'
import Meta from '@/components/Meta'
import Nav from '@/components/Nav'
import Placeholder from '@/components/Placeholder'
import PostCard from '@/components/PostCard'
import UploadDialog from '@/components/UploadDialog'
import useCondensedNav from '@/hooks/useCondensedNav'
import { deletePost } from '@/lib/actions'
import { SITE_URL } from '@/lib/config'
import { profileIdFromPath } from '@/lib/routes'
import { useAppState } from '@/lib/store'
import type { Post } from '@/lib/types'

export const ProfileScreen = () => {
  const router = useRouter()
  const { ready, posts, users, user } = useAppState()
  const condensed = useCondensedNav()

  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Post | null>(null)
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState<number | null>(null)

  const routeId = typeof router.query.id === 'string' ? router.query.id : null
  const profileId = routeId || profileIdFromPath(router.asPath)
  const profile = users.find(item => item.id === profileId)
  const isOwn = !!user && !!profileId && user.id === profileId

  const needle = search.trim().toLowerCase()
  const own = (posts ?? [])
    .filter(post => post.userId === profileId)
    .filter(post => !needle || (post.desc || '').toLowerCase().includes(needle))

  if (!profileId || !ready) {
    return (
      <>
        <Nav condensed={condensed} />
        <Placeholder icon="yin-yang" spin title="Balancing" />
      </>
    )
  }

  if (!profile && !isOwn) {
    return (
      <>
        <Meta title={profileId} desc="profile" />
        <Nav backHref="/" condensed={condensed} profileId={profileId} />
        <div className="mx-auto w-full max-w-md px-4 pb-24">
          <div className="rounded-2xl border border-line bg-surface">
            <Placeholder icon="user-circle" title="Profile doesn't exist" />
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Meta
        cover={profile?.url}
        desc="profile"
        title={profile?.username || profileId}
        url={`${SITE_URL}/profile/${profileId}`}
      />

      <Nav
        backHref="/"
        condensed={condensed}
        onSearchChange={setSearch}
        onUpload={() => setUploading(true)}
        profileId={profileId}
        search={search}
      />

      <Feed
        empty={
          <div className="rounded-2xl border border-line bg-surface">
            <Placeholder
              action={isOwn ? () => setUploading(true) : undefined}
              actionDisabled={isOwn && !user?.approved}
              actionText="Upload"
              desc={
                isOwn
                  ? 'You can upload profile picture, change nickname/id and edit about section.'
                  : undefined
              }
              icon={isOwn ? undefined : 'image-polaroid'}
              logo={isOwn}
              title={isOwn ? 'Welcome @unicorn' : 'No posts'}
            />
          </div>
        }
        posts={own}
        renderPost={post => (
          <PostCard
            deleting={deleting === post.id}
            onDelete={
              isOwn
                ? () => {
                    setDeleting(post.id)
                    void deletePost({ userId: post.userId, postId: post.id, url: post.url }).then(
                      () => setDeleting(null)
                    )
                  }
                : undefined
            }
            onEdit={isOwn ? () => setEditing(post) : undefined}
            post={post}
            profile={profile}
          />
        )}
      />

      {(uploading || editing) && user && (
        <UploadDialog
          onClose={() => {
            setUploading(false)
            setEditing(null)
          }}
          post={editing}
        />
      )}
    </>
  )
}

export default ProfileScreen
