/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone', // Necesario para Docker multi-stage build

  // Variables de entorno accesibles en el servidor (sin NEXT_PUBLIC_)
  env: {
    API_URL: process.env.NEXT_PUBLIC_API_URL,
  },

  // Permitir imágenes de MinIO/S3
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '9000',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.s3.amazonaws.com',
        pathname: '/**',
      },
    ],
  },

  // Headers de seguridad
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
