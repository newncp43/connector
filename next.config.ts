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
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "ALLOW-FROM https://dohomecrm--uat.sandbox.lightning.force.com"
          },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'self' https://dohomecrm--uat.sandbox.lightning.force.com https://*.force.com;"
          }
        ]
      }
    ];
  }
};

export default nextConfig;
