import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // アイコン画像アップロードのため既定の1MBから引き上げる
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;
