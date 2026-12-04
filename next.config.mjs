/** @type {import('next').NextConfig} */
const basePath = process.env.NEXT_BASE_PATH || '';
const nextConfig = { output: 'export', images: { unoptimized: true }, reactStrictMode: true, trailingSlash: true, basePath };
export default nextConfig;
