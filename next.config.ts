import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/sg-ftt",
  assetPrefix: "/sg-ftt",
  images: { unoptimized: true },
  trailingSlash: true,
  reactCompiler: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: "/sg-ftt",
  },
};

export default nextConfig;
