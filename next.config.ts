import type { NextConfig } from 'next'

// Only these reach the client bundle. Anything else stays out of it.
const CLIENT_ENV_KEYS = [
  'version',
  'name',
  'description',
  'assetPrefix',
  'storageProvider',
  'storageApiUrl'
] as const

const clientEnv = CLIENT_ENV_KEYS.reduce<Record<string, string>>((acc, key) => {
  const value = process.env[key]
  if (typeof value !== 'undefined') acc[key] = value
  return acc
}, {})

const nextConfig: NextConfig = {
  trailingSlash: true,
  output: 'export',
  reactStrictMode: true,
  devIndicators: false,
  images: { unoptimized: true },
  env: { ...clientEnv, ENV: process.env.NODE_ENV }
}

export default nextConfig
