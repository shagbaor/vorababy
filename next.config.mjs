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
        // Google / Firebase sign-in runs through our own domain, so the Google
        // account chooser shows app.vorapicks.com instead of the Firebase
        // project address (Firebase's "proxy auth requests" setup).
        { source: '/__/auth/:path*', destination: 'https://vorapicks-dev.firebaseapp.com/__/auth/:path*' },
        { source: '/__/firebase/:path*', destination: 'https://vorapicks-dev.firebaseapp.com/__/firebase/:path*' },
        { source: '/', has: app, destination: '/webapp/index.html' },
        // /app-auth/: the Android app's SMS sign-up fallback page (a site page,
        // served here because app.vorapicks.com is a Firebase-approved domain).
        { source: '/:path((?!api/|webapp/|_next/|app-auth/).*)', has: app, destination: '/webapp/:path' },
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
