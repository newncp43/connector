// import type { NextConfig } from 'next';

// const nextConfig: NextConfig = {
//   async rewrites() {
//     return [
//       {
//         source: '/api/tiktok-comment',
//         destination: 'https://connect-x-stable.connect-x.tech/connectx/api/tiktokaccountconnector/0DEV0rgRAndDConnectX/comment',
//       },
//     ];
//   },
// };

// export default nextConfig;
module.exports = {
  async rewrites() {
    return [
      {
        source: '/api/tiktok-comment',
        destination: 'https://connect-x-stable.connect-x.tech/connectx/api/tiktokaccountconnector/0DEV0rgRAndDConnectX/comment',
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*", // ทุกหน้า
        headers: [
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'self' https://dohomecrm--uat.sandbox.lightning.force.com https://*.force.com;"
          }
        ]
      }
    ];
  },
};

