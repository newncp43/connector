import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: 'p16-sign-sg.tiktokcdn.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'p16-common-sign-useastred.tiktokcdn-eu.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'sg-live.slatic.net',
        port: '',
        pathname: '/original/**',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/tiktok-comment',
        destination:
          'https://connect-x-stable.connect-x.tech/connectx/api/tiktokaccountconnector/:orgId/comment',
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*', // ทุกหน้า
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self' https://dohomecrm--uat.sandbox.lightning.force.com https://*.force.com;",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
