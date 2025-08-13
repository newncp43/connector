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
};

