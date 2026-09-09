import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState } from 'react'

import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { saveProfile, signOut } from '@/lib/actions'
import { cloudinarySquareUrl } from '@/lib/images'
import { buildAboutRoute, buildProfileRoute, normalizePath } from '@/lib/routes'
import { useAppState } from '@/lib/store'
import { useThemeMode } from '@/lib/theme'
import type { Profile } from '@/lib/types'

interface NavProps {
  /** The profile whose page this is, when there is one. */
  profileId?: string | null
  search?: string
  onSearchChange?: (value: string) => void
  onUpload?: () => void
  onLogin?: () => void
  backHref?: string
  /** True once the page is scrolled far enough for the condensed bar. */
  condensed?: boolean
}

const Avatar = ({ profile, size }: { profile?: Profile | null; size: number }) =>
  profile?.url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt="" className="size-full object-cover" src={cloudinarySquareUrl(profile.url, size * 2)} />
  ) : (
    <span className="flex size-full items-center justify-center text-ink-faint">
      <Icon name="user-circle" size={size} weight="fill" />
    </span>
  )

export const Nav = ({
  profileId,
  search = '',
  onSearchChange,
  onUpload,
  onLogin,
  backHref,
  condensed = false
}: NavProps) => {
  const router = useRouter()
  const { user, users } = useAppState()
  const { isDark, toggle } = useThemeMode()

  const [editingUsername, setEditingUsername] = useState(false)
  const [editingPath, setEditingPath] = useState('')
  const [username, setUsername] = useState('')
  const [searching, setSearching] = useState(false)

  const path = normalizePath(router.asPath)
  const isHome = path === '/'
  const profile = users.find(item => item.id === profileId) ?? null
  const ownProfile = users.find(item => item.id === user?.id) ?? null
  const isOwnProfile = !!user && !!profileId && user.id === profileId

  // Navigating away closes the username editor, adjusted during render rather
  // than in an effect.
  if (editingPath !== path) {
    setEditingPath(path)
    if (editingUsername) setEditingUsername(false)
  }

  const canSearch = !!onSearchChange
  // Signed-out visitors land on the search field rather than the icon row,
  // which is how the home page reads today.
  const searchOpen = canSearch && (searching || !!search || (!user && isHome))
  const label = profile?.username || profileId || 'unicorn'
  const aboutHref = profileId ? buildAboutRoute(profileId) : '/about/'
  const canUpload = !!user && !!onUpload

  const themeButton = user && (
    <Button
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      icon={isDark ? 'sun' : 'moon'}
      onClick={toggle}
    />
  )

  const icons = (
    <>
      {!isHome && (
        <Link aria-label="Home" href="/">
          <Icon name="home" />
        </Link>
      )}
      {canSearch && !searchOpen && (
        <Button aria-label="Open search" icon="search" onClick={() => setSearching(true)} />
      )}
      {themeButton}
      {user ? (
        isOwnProfile || !isHome ? (
          <Button aria-label="Log out" icon="power-off" onClick={() => void signOut()} />
        ) : (
          <Link
            aria-label="View your profile"
            className="size-9 overflow-hidden rounded-full border-2 border-line"
            href={buildProfileRoute(user.id)}
          >
            <Avatar profile={ownProfile} size={32} />
          </Link>
        )
      ) : (
        onLogin && <Button aria-label="Log in" icon="user-circle" onClick={onLogin} />
      )}
    </>
  )

  const searchField = (
    <div className="flex w-full max-w-xs items-center gap-1 rounded-full border border-line bg-surface pl-3 pr-1">
      <span className="text-ink-faint">
        <Icon name="search" size={20} />
      </span>
      <Input
        aria-label="Search"
        autoFocus={searching}
        className="h-11 border-0 bg-transparent px-1 focus:border-0"
        id="search"
        onChange={event => onSearchChange?.(event.target.value)}
        placeholder={profileId ? `Search @${label}` : 'Search @unicorn'}
        value={search}
      />
      {(searching || search) && (
        <Button
          aria-label={search ? 'Clear search' : 'Close search'}
          icon="times-circle"
          iconSize={22}
          onClick={() => {
            onSearchChange?.('')
            setSearching(false)
          }}
          tone="faint"
        />
      )}
    </div>
  )

  const leftAction = backHref ? (
    <Link className="font-medium text-ink" href={backHref}>
      Back
    </Link>
  ) : canUpload ? (
    <Button
      disabled={!user?.approved}
      label="Upload"
      onClick={onUpload}
      tone="go"
      variant="text"
    />
  ) : onLogin ? (
    <Button label="Login" onClick={onLogin} variant="text" />
  ) : (
    <span className="w-16" />
  )

  return (
    <header className="sticky top-0 z-20 w-full">
      {condensed ? (
        <div className="border-b border-line bg-surface">
          <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-2">
            <Link
              className="size-9 shrink-0 overflow-hidden rounded-full border border-line bg-surface"
              href={profileId ? buildProfileRoute(profileId) : '/'}
            >
              {profileId ? (
                <Avatar profile={profile} size={32} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="" className="size-full object-cover" src="/static/unilogo.gif" />
              )}
            </Link>
            <span className="truncate font-medium text-ink">@{label}</span>

            <div className="ml-auto flex shrink-0 items-center gap-1">
              {canSearch && (
                <Button
                  aria-label="Open search"
                  icon="search"
                  onClick={() => setSearching(true)}
                />
              )}
              {themeButton}
              {canUpload && (
                <Button
                  aria-label="Upload a post"
                  disabled={!user?.approved}
                  icon="arrow-circle-up"
                  onClick={onUpload}
                  tone="go"
                />
              )}
              <Link aria-label="About" href={aboutHref}>
                <Icon name="info-circle" />
              </Link>
              {user ? (
                <Button aria-label="Log out" icon="power-off" onClick={() => void signOut()} />
              ) : (
                onLogin && <Button aria-label="Log in" icon="user-circle" onClick={onLogin} />
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-3 bg-ground px-4 pb-4 pt-3">
          {/* The search field takes the icons' place while it is open, exactly
              as it does in production. */}
          <div className="flex min-h-11 items-center justify-center gap-1">
            {searchOpen ? searchField : icons}
          </div>

          <div className="flex w-full items-center justify-center gap-6">
            <div className="flex w-24 justify-end">{leftAction}</div>

            <Link
              aria-label={profileId ? `@${label}` : '@unicorn'}
              className="size-24 shrink-0 overflow-hidden rounded-full border-2 border-line bg-surface"
              href={profileId ? buildProfileRoute(profileId) : '/'}
            >
              {profileId ? (
                <Avatar profile={profile} size={96} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="" className="size-full object-cover" src="/static/unilogo.gif" />
              )}
            </Link>

            <div className="flex w-24 justify-start">
              <Link className="font-medium text-ink" href={aboutHref}>
                About
              </Link>
            </div>
          </div>

          {isOwnProfile && editingUsername ? (
            <div className="flex items-center gap-2">
              <Input
                aria-label="Username"
                className="h-10 w-48"
                defaultValue={profile?.username ?? ''}
                onChange={event => setUsername(event.target.value)}
                placeholder={profile?.username || 'Set username'}
              />
              <Button
                aria-label="Save username"
                icon="save"
                iconSize={24}
                onClick={() => {
                  void saveProfile({ username }).then(saved => {
                    if (saved) setEditingUsername(false)
                  })
                }}
                tone="go"
              />
              <Button
                aria-label="Cancel username editing"
                icon="times-circle"
                iconSize={24}
                onClick={() => setEditingUsername(false)}
              />
            </div>
          ) : isOwnProfile ? (
            <Button
              label={`@${label}`}
              onClick={() => setEditingUsername(true)}
              variant="text"
            />
          ) : (
            <p className="font-medium text-ink">@{label}</p>
          )}
        </div>
      )}
    </header>
  )
}

export default Nav
