/**
 * Every route ends in a slash. `trailingSlash` is on and the export is static,
 * so these have to agree with the rewrites in firebase.json.
 */
export const normalizePath = (path?: string | null): string => {
  const pathname = String(path ?? '').split('?')[0].split('#')[0]

  if (!pathname || pathname === '/') return '/'

  return pathname.endsWith('/') ? pathname : `${pathname}/`
}

type QueryValue = string | number | boolean | null | undefined

const buildRoute = (pathname: string, query: Record<string, QueryValue> = {}) => {
  const normalizedPath = normalizePath(pathname)
  const params = new URLSearchParams()

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== false && value !== '') {
      params.set(key, String(value))
    }
  })

  const nextQuery = params.toString()

  return nextQuery ? `${normalizedPath}?${nextQuery}` : normalizedPath
}

export const buildHomeRoute = ({ search = '' }: { search?: string } = {}) =>
  buildRoute('/', { search })

export const buildProfileRoute = (profileId?: string | null) =>
  profileId ? normalizePath(`/profile/${profileId}/`) : '/'

export const buildAboutRoute = (profileId?: string | null) =>
  profileId ? normalizePath(`/profile/${profileId}/about/`) : '/about/'

export const buildPostRoute = (postId?: string | number | null) =>
  postId ? normalizePath(`/post/${postId}/`) : '/'

export const getAboutCloseRoute = (profileId?: string | null) =>
  profileId ? buildProfileRoute(profileId) : '/'

/** The profile id in `/profile/<id>/` or `/profile/<id>/about/`, if there is one. */
export const profileIdFromPath = (path?: string | null): string | null => {
  const segments = normalizePath(path).split('/').filter(Boolean)
  return segments[0] === 'profile' && segments[1] ? segments[1] : null
}
