import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.ordexe.app",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "img.magnific.com",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "placehold.net",
        port: "",
        pathname: "**",
      },
    ],
  },
};

export default nextConfig;
