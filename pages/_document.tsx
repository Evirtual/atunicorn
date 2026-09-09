import { Head, Html, Main, NextScript } from 'next/document'

import { themeScript } from '@/lib/theme'

export default function Document() {
  return (
    <Html lang="en" suppressHydrationWarning>
      <Head />
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
