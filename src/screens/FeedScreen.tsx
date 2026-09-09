import { useRouter } from 'next/router'
import { useState } from 'react'

import Feed from '@/components/Feed'
import LoginDialog from '@/components/LoginDialog'
import Meta from '@/components/Meta'
import Nav from '@/components/Nav'
import Placeholder from '@/components/Placeholder'
import PostCard from '@/components/PostCard'
import UploadDialog from '@/components/UploadDialog'
import useCondensedNav from '@/hooks/useCondensedNav'
import { buildHomeRoute } from '@/lib/routes'
import { useAppState } from '@/lib/store'
import type { Post } from '@/lib/types'

const matches = (post: Post, query: string) => {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return (
    (post.username || '').toLowerCase().includes(needle) ||
    (post.desc || '').toLowerCase().includes(needle)
  )
}

export const FeedScreen = () => {
  const router = useRouter()
  const { posts, users, user } = useAppState()
  const condensed = useCondensedNav()

  const routeSearch = typeof router.query.search === 'string' ? router.query.search : ''
  const [login, setLogin] = useState(false)
  const [uploading, setUploading] = useState(false)

  const onSearchChange = (value: string) => {
    void router.replace(buildHomeRoute({ search: value }), undefined, {
      shallow: true,
      scroll: false
    })
  }

  const visible = (posts ?? []).filter(post => matches(post, routeSearch))
  const loaded = Array.isArray(posts)

  return (
    <>
      <Meta />

      <Nav
        condensed={condensed}
        onLogin={() => setLogin(true)}
        onSearchChange={onSearchChange}
        onUpload={() => setUploading(true)}
        search={routeSearch}
      />

      <Feed
        empty={
          <div className="rounded-2xl border border-line bg-surface">
            <Placeholder
              icon={loaded && routeSearch ? 'image-polaroid' : 'yin-yang'}
              spin={!loaded || !routeSearch}
              title={loaded && routeSearch ? 'No results' : 'Balancing'}
              desc={loaded && routeSearch ? `No posts matched "${routeSearch}".` : undefined}
            />
          </div>
        }
        posts={visible}
        renderPost={post => (
          <PostCard post={post} profile={users.find(item => item.id === post.userId)} showAuthor />
        )}
      />

      {login && !user && <LoginDialog onClose={() => setLogin(false)} />}
      {uploading && user && <UploadDialog onClose={() => setUploading(false)} />}
    </>
  )
}

export default FeedScreen
