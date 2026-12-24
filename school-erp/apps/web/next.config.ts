import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@school-erp/design-system', '@school-erp/auth'],
  async rewrites() {
    return [{ source: '/favicon.ico', destination: '/icon.svg' }];
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = { type: 'memory' };
    }
    return config;
  },
};

export default nextConfig;
