import { PHASE_PRODUCTION_BUILD } from 'next/constants'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  turbopack: {},
}

export default async (phase: string) => {
  if (phase === PHASE_PRODUCTION_BUILD) {
    const { default: withSerwist } = await import('@serwist/next')
    return withSerwist({
      swSrc: 'src/sw.ts',
      swDest: 'public/sw.js',
      cacheOnNavigation: true,
      reloadOnOnline: true,
    })(nextConfig)
  }
  return nextConfig
}
