/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
            { source: '/admin', destination: '/admin/index.html', permanent: false },
            { source: '/pesan', destination: '/#menu', permanent: false }
    ];
  }
};

module.exports = nextConfig;
