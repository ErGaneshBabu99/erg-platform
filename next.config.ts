import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Performance
  compress: true,
  poweredByHeader: false,

  // Image optimization - static assets served directly via Cloudflare Workers Assets
  images: {
    unoptimized: true,
  },

  // Client-heavy packages externalized from server functions
  serverExternalPackages: [
    "pdfjs-dist",
    "jspdf",
  ],

  // Exclude large local Norms PDFs from Vercel serverless traces
  outputFileTracingExcludes: {
    "/*": ["./Norms/**"],
  },

  // Strict mode for better development
  reactStrictMode: true,

  // ESLint
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Bundle analyzer (enable via ANALYZE=true)
  ...(process.env.ANALYZE === "true" && {
    // @ts-ignore
    bundleAnalyzer: { enabled: true },
  }),

  // URLs and internal links are written without trailing slashes
  trailingSlash: false,

  // Rewrites for standalone static PWA map & SEO-friendly Charrate route slugs
  async rewrites() {
    return [
      {
        source: "/map",
        destination: "/map/index.html",
      },
      {
        source: "/map/",
        destination: "/map/index.html",
      },
      {
        source: "/map/phidim-to-charrate-trek-route",
        destination: "/map/index.html",
      },
      {
        source: "/charrate-offline-gis-map",
        destination: "/map/index.html",
      },
      {
        source: "/chharrate-route",
        destination: "/map/index.html",
      },
      {
        source: "/falelung-route",
        destination: "/map/index.html",
      },
      {
        source: "/phidim-to-charrate",
        destination: "/map/index.html",
      },
    ];
  },

  // Redirects for old/retired URLs (permanent 308/301 to avoid 404s on previously shared links)
  async redirects() {
    return [
      {
        source: "/district-rate/:slug([\\w-]+)-2083-2084",
        destination: "/district-rate/:slug-2083-84",
        permanent: true,
      },
    ];
  },

  // Headers (additional security)
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            // HSTS: browsers always use HTTPS for 2 years, subdomains included
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
      {
        // Cache static assets aggressively
        source: "/static/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
