import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  /* Old in-page picker URLs: /create/xmas?mode=tree|booth|globe now live on their own pages. */
  async redirects() {
    return [{ source: "/create/xmas", has: [{ type: "query", key: "mode", value: "(?<mode>tree|booth|globe)" }], destination: "/create/xmas/:mode", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
