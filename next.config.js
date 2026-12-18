const createMDX = require("@next/mdx");

/** @type {import('next').NextConfig} */

const images = {
  remotePatterns: [
    {
      protocol: "https",
      hostname: "https://api.sandbox.meru.host/graphql",
      port: "",
    },
    {
      protocol: "https",
      hostname: "wdp-api-staging.s3.us-west-2.amazonaws.com",
      port: "",
    },
    {
      protocol: "https",
      hostname: "wdp-api-stg.s3.us-west-2.amazonaws.com",
      port: "",
    },
    {
      protocol: "https",
      hostname: "**.meru.host",
      port: "",
    },
    {
      protocol: "https",
      hostname: "**.digitaloceanspaces.com",
      port: "",
    },
    {
      protocol: "http",
      hostname: "localhost",
      port: "6007",
    },
    {
      protocol: "http",
      hostname: "localhost",
      port: "6224",
    },
    {
      protocol: "http",
      hostname: "localhost",
      port: "3001",
    },
    {
      protocol: "http",
      hostname: "localhost",
      port: "10042",
    },
    {
      protocol: "http",
      hostname: "localhost",
      port: "6224"
    },
  ],
  deviceSizes: [640, 750, 828, 1080, 1200, 1310, 1920],
  formats: ["image/avif", "image/webp"],
  imageSizes: [128, 256, 384],
};

const compiler = {
  relay: {
    src: "./",
    language: "typescript",
    artifactDirectory: "__generated__",
  },
  styledComponents: true,
};

// Add secret keys here
// https://nextjs.org/docs/app/api-reference/next-config-js/env
const env = {
  googleMapsKey: process.env.GOOGLE_MAPS_KEY,
};

const nextConfig = {
  env,
  pageExtensions: ["md", "mdx", "ts", "tsx"],
  transpilePackages: ["@spissvinkel/alea"],
  images,
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  compiler,
  // Because we need runtime env vars, we need to avoid generating any pages at
  // buildtime. This (or any) top-level dynamic segment ensures we opt all
  // routes out of Next's buildtime generation.
  //
  // Keep this rewrite here, not in middleware: Next 15.5+ doesn't cache pages
  // that are rewritten in middleware.
  async rewrites() {
    return {
      beforeFiles: [
        {
          // Same exclusions as the middleware matcher, plus `/dynamic` itself, so
          // paths already rewritten by middleware aren't prefixed twice.
          source:
            "/:path((?!dynamic(?:/|$)|api|_next/static|_next/image|favicon.ico).*)",
          destination: "/dynamic/:path",
        },
      ],
    };
  },
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
  async headers() {
    return [
      {
        source: "/:path*", // Match all routes
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, proxy-revalidate" },
          { key: "CDN-Cache-Control", value: "no-store, no-cache, must-revalidate, proxy-revalidate" },
          { key: "Cloudflare-CDN-Cache-Control", value: "no-store, no-cache, must-revalidate, proxy-revalidate" },
          { key: "Pragma", value: "no-cache" },
          { key: "Expires", value: "0" },
        ],
      },

      {
        source: "/fonts/(.*)",
        headers: [
          {
            key: "Cache-control",
            value: "public, immutable, max-age=31536000",
          },
        ],
      },
    ];
  },
};

if (process.env.NODE_ENV === "production" || process.env.REDIS_CACHE === "enabled") {
  nextConfig.cacheHandler = require.resolve("./customized-cache-handler.cjs");
  nextConfig.cacheMaxMemorySize = 0;
}

const withMDX = createMDX();

module.exports = withMDX(nextConfig);
