import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server build for the Docker image (node server.js).
  output: "standalone",
  // Lets `<slug>.localhost:3000` load dev assets when testing store subdomains.
  allowedDevOrigins: ["*.localhost"],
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
