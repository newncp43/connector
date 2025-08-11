import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*", // ทุกหน้า
        headers: [
          {
            key: "X-Frame-Options",
            value: ""
          },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'self' https://dohomecrm--uat.sandbox.lightning.force.com https://*.force.com;"
          }
        ]
      }
    ];
  },
};

export default nextConfig;
