/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@telehealth/shared'],
  reactStrictMode: true,
  output: 'standalone',
  eslint: {
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
