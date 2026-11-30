/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // The home banner picture is uploaded through a server action (Vercel
  // allows request bodies up to 4.5 MB).
  experimental: {
    serverActions: { bodySizeLimit: '5mb' },
  },
  // app.vorapicks.com serves the Vorapicks web app (the Flutter app built for
  // browsers, in public/webapp). Its API calls (/api/...) reach this server
  // directly, so no cross-site rules are needed.
  async rewrites() {
    const app = [{ type: 'host', value: 'app.vorapicks.com' }]
    return {
      beforeFiles: [
        { source: '/', has: app, destination: '/webapp/index.html' },
        { source: '/:path((?!api/|webapp/|_next/).*)', has: app, destination: '/webapp/:path' },
      ],
    }
  },
  async headers() {
    return [
      // The app shell must not be cached, so a new release shows at once.
      { source: '/webapp/(index.html|flutter_bootstrap.js|flutter_service_worker.js|version.json|main.dart.js)', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
    ]
  },
}

export default nextConfig
