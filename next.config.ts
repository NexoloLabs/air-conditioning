import type { NextConfig } from "next";
const config: NextConfig = {
  images: { unoptimized: true },
  poweredByHeader: false,
  experimental: { cpus: 2 },
};
export default config;
