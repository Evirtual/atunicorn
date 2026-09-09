import type { AppProps } from 'next/app'
import { useEffect } from 'react'

import Layout from '@/components/Layout'
import { init } from '@/lib/actions'
import '@/styles/globals.css'

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => init(), [])

  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  )
}
