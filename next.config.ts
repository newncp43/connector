import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',  // หรือใส่ '*' ถ้าอยากให้ทั้ง http/https
        hostname: '**',     // อนุญาตทุกโดเมน
      },
      // {
      //   protocol: 'https',
      //   hostname: 'firebasestorage.googleapis.com',
      //   port: '',
      //   pathname: '**',
      // },
      // {
      //   protocol: 'https',
      //   hostname: 'p16-sign-sg.tiktokcdn.com',
      //   port: '',
      //   pathname: '/**',
      // },
      // {
      //   protocol: 'https',
      //   hostname: 'p16-common-sign-useastred.tiktokcdn-eu.com',
      //   port: '',
      //   pathname: '/**',
      // },
      // {
      //   protocol: 'https',
      //   hostname: 'sg-test-11.slatic.net',
      //   port: '',
      //   pathname: '/other/common/**',
      // },
      // {
      //   protocol: 'https',
      //   hostname: 'sg-live.slatic.net',
      //   port: '',
      //   pathname: '/original/**',
      // },
      // {
      //   protocol: 'https',
      //   hostname: 'filebroker-cdn.lazada.co.th',
      //   port: '',
      //   pathname: '/kf/**',
      // },
      // {
      //   protocol: 'https',
      //   hostname: 'th-live.slatic.net',
      //   port: '',
      //   pathname: '/**', // อนุญาตทุก path
      // },
      // // เพิ่มโดเมนอื่นๆ ที่คุณต้องการอนุญาตที่นี่
      // {
      //   protocol: 'https',
      //   hostname: '*.lazada.co.th',
      // },
      // {
      //   protocol: 'https',
      //   hostname: '*.slatic.net',
      // },
      // {
      //   protocol: 'https',
      //   hostname: 'p16-pigeonfe-sg.ibyteimg.com',
      //   port: '',
      //   pathname: '/**',
      // },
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
