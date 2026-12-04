import path from "node:path";
import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";

loadEnvConfig(path.resolve(__dirname, ".."), process.env.NODE_ENV !== "production");

const BACKEND_INTERNAL_ORIGIN = (process.env.API_INTERNAL_URL ?? "http://nginx/api")
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${BACKEND_INTERNAL_ORIGIN}/api/:path*` },
      { source: "/sanctum/:path*", destination: `${BACKEND_INTERNAL_ORIGIN}/sanctum/:path*` },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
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
