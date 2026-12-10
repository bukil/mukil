module.exports = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/:directory(models|images)/optimized/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }
        ]
      }
    ]
  }
}
