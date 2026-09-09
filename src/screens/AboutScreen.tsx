import { useRouter } from 'next/router'
import { useState } from 'react'

import AboutEditor from '@/components/AboutEditor'
import Markdown from '@/components/Markdown'
import Meta from '@/components/Meta'
import Nav from '@/components/Nav'
import Button from '@/components/ui/Button'
import useCondensedNav from '@/hooks/useCondensedNav'
import { SITE_URL } from '@/lib/config'
import { getAboutCloseRoute, profileIdFromPath } from '@/lib/routes'
import { useAppState } from '@/lib/store'

const DEFAULT_ABOUT = [
  '**A place to express your uniqueness**',
  '',
  'in ways that inspire us to feel more confident in our everyday life.',
  '',
  '---',
  '',
  '### Inspired by',
  '',
  '[Unicorn Art](https://dribbble.com/shots/4409254-Scenarium-icons-vol-9)',
  '',
  '### Developed using',
  '',
  '[Next.js](https://nextjs.org/) [React](https://reactjs.org/) [TypeScript](https://www.typescriptlang.org/) [Tailwind](https://tailwindcss.com/) [Firebase](https://firebase.google.com/)'
].join('\n')

interface AboutScreenProps {
  /** True for `/profile/<id>/about/`, false for the site's own `/about/`. */
  forProfile?: boolean
}

export const AboutScreen = ({ forProfile = false }: AboutScreenProps) => {
  const router = useRouter()
  const { users, user } = useAppState()
  const condensed = useCondensedNav()
  const [editing, setEditing] = useState(false)

  const routeId = typeof router.query.id === 'string' ? router.query.id : null
  const profileId = forProfile ? routeId || profileIdFromPath(router.asPath) : null
  const profile = users.find(item => item.id === profileId)
  const isOwn = !!user && !!profileId && user.id === profileId

  const title = profileId ? profile?.username || profileId : 'unicorn'
  const body = profileId
    ? profile?.about ||
      `Welcome @${profile?.username || profileId}\n\nThis is\n@${profile?.username || profileId}\nabout section`
    : DEFAULT_ABOUT

  return (
    <>
      <Meta
        cover={profile?.url}
        desc="about"
        title={title}
        url={profileId ? `${SITE_URL}/profile/${profileId}` : `${SITE_URL}/about/`}
      />

      <Nav
        backHref={getAboutCloseRoute(profileId)}
        condensed={condensed}
        profileId={profileId}
      />

      <div className="mx-auto w-full max-w-2xl px-4 pb-24">
        <div className="relative rounded-2xl border border-line bg-surface px-5 py-8">
          {isOwn && (
            <div className="absolute right-3 top-3">
              <Button
                aria-label="Edit about"
                icon="pencil"
                iconSize={20}
                onClick={() => setEditing(true)}
                variant="option"
              />
            </div>
          )}

          <Markdown centered={!profileId}>{body}</Markdown>
        </div>
      </div>

      {editing && <AboutEditor onClose={() => setEditing(false)} profile={profile} />}
    </>
  )
}

export default AboutScreen
