const proxy = process.env.PROXY

module.exports = {
  reactStrictMode: false,
  experimental: {
    // Also caps bodies forwarded to the backend; past it the rest is dropped. Bodies are held in memory.
    middlewareClientMaxBodySize: '1gb'
  },
  // Next only lints pages, components and lib by default, which misses redux, styles and layouts.
  eslint: {
    dirs: ['pages', 'src', 'redux', 'styles', 'layouts', 'urls.js']
  },
  webpack: (config, options) => {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack']
    })

    return config
  },
  async rewrites () {
    return [
      {
        source: '/api/:path*/',
        destination: `http://${proxy}/:path*/` // Proxy to Backend
      }
    ]
  },
  trailingSlash: true
}
