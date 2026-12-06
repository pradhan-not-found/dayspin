import type { NextConfig } from 'next';
import path from 'node:path';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The Expo app's lockfile sits one level up; this package is its own root.
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
