import type { ReactNode } from 'react'

import { useAppState } from '@/lib/store'

/**
 * The loading screen stays light in both modes: the GIF has a white background
 * baked into the asset, so a dark overlay would frame it in a white box.
 */
const Loader = () => (
  <div className="fixed inset-0 z-[999] flex items-center justify-center bg-white p-5">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt="Loading" className="w-48 max-w-[70vw]" height={300} src="/static/unilogo.gif" width={400} />
  </div>
)

const Notice = ({ children, tone }: { children: ReactNode; tone: 'error' | 'success' | 'info' }) => (
  <div
    className={[
      'fixed bottom-5 right-5 z-40 max-w-sm rounded-2xl px-5 py-3 font-medium text-ink shadow-lg',
      tone === 'error' ? 'bg-stop' : tone === 'success' ? 'bg-go' : 'bg-link/80'
    ].join(' ')}
    role="status"
  >
    {children}
  </div>
)

export const Layout = ({ children }: { children: ReactNode }) => {
  const { ready, user, error, success } = useAppState()

  return (
    <>
      {/* Rendered into the static HTML too, since the store is not ready at
          build time either. That way the first paint is the loading screen
          rather than an empty feed waiting on Firebase. */}
      {!ready && <Loader />}

      {user && !user.approved && (
        <Notice tone="info">Account is pending for approval.</Notice>
      )}

      {(error || success) && (
        <Notice tone={error ? 'error' : 'success'}>{error?.message || success?.message}</Notice>
      )}

      {children}
    </>
  )
}

export default Layout
