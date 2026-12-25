import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      // Material gratuito do Reels 1 (página estática, fora de /[lang]).
      { source: "/google", destination: "/materiais/google.html" },
    ];
  },
};

export default nextConfig;
