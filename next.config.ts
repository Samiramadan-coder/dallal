import type { NextConfig } from "next";

import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // The largest post is a sell request: ten 10 MB photos + multipart
      // overhead
      bodySizeLimit: "110mb",
    },
    // Server Action posts pass through the proxy, which only buffers this
    // much of a request body (10 MB by default)
    proxyClientMaxBodySize: "110mb",
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "api.dallalhoolee.com" }],
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
