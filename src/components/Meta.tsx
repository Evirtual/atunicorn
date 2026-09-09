import Head from 'next/head'

import { SITE_URL } from '@/lib/config'

interface MetaProps {
  title?: string | null
  desc?: string | null
  url?: string | null
  cover?: string | null
}

const DEFAULT_DESCRIPTION =
  "It's a place to express your uniqueness in ways that inspire us to feel more confident in our everyday life"

export const Meta = ({ title, desc, url, cover }: MetaProps) => {
  const pageTitle = desc ? `@${title} - ${desc}` : title ? `@${title}` : '@unicorn'
  const socialTitle = title ? `@${title}` : '@unicorn'
  const pageDescription = desc || DEFAULT_DESCRIPTION
  const pageUrl = url || `${SITE_URL}/`
  const pageImage = cover ? `${cover}.png` : `${SITE_URL}/static/unicover-updated.png`

  return (
    <Head>
      <title>{pageTitle}</title>
      <meta content="width=device-width, initial-scale=1" name="viewport" />
      <meta content="@unicorn" name="author" />
      <meta content={pageTitle} name="title" />
      <meta content={pageDescription} name="description" />

      <meta content="website" property="og:type" />
      <meta content={pageUrl} property="og:url" />
      <meta content={socialTitle} property="og:title" />
      <meta content={pageDescription} property="og:description" />
      <meta content={pageImage} property="og:image" />
      <meta content="image/png" property="og:image:type" />
      <meta content="1200" property="og:image:width" />
      <meta content="630" property="og:image:height" />

      <meta content="summary_large_image" property="twitter:card" />
      <meta content={pageUrl} property="twitter:url" />
      <meta content={socialTitle} property="twitter:title" />
      <meta content={pageDescription} property="twitter:description" />
      <meta content={pageImage} property="twitter:image" />

      <meta content="yes" name="mobile-web-app-capable" />
      <meta content="yes" name="apple-mobile-web-app-capable" />
      <meta content="@unicorn" name="application-name" />
      <meta content="#FFFFFF" name="msapplication-TileColor" />
      <meta content="/static/mstile-310x310.png" name="msapplication-square150x150logo" />

      <link href="/static/favicon.ico" rel="shortcut icon" type="image/x-icon" />
      <link href="/static/favicon.ico" rel="icon" type="image/x-icon" />
      <link href="/static/favicon-196x196.png" rel="icon" sizes="196x196" type="image/png" />
      <link href="/static/favicon-32x32.png" rel="icon" sizes="32x32" type="image/png" />
      <link href="/static/favicon-16x16.png" rel="icon" sizes="16x16" type="image/png" />
      <link
        href="/static/apple-touch-icon-152x152.png"
        rel="apple-touch-icon-precomposed"
        sizes="152x152"
      />
      <link href="/static/manifest.json" rel="manifest" />
    </Head>
  )
}

export default Meta
