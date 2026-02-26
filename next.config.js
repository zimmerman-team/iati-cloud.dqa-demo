/** @type {import('next').NextConfig} */
const nextConfig = {
  compiler: {
    styledComponents: true,
  },
  // Produces a self-contained .next/standalone directory — required for the Docker image
  output: 'standalone',
}

module.exports = nextConfig
