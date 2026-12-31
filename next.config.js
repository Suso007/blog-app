/** @type {import('next').NextConfig} */
const nextConfig = {
  // Ship the Markdown posts with the routes that read them at runtime
  outputFileTracingIncludes: {
    '/api/posts': ['./content/posts/**/*'],
    '/blog/[slug]': ['./content/posts/**/*'],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
}

module.exports = nextConfig
