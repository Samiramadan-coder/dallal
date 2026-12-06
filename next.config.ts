import type { NextConfig } from "next";

import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // The store application: up to three 5 MB files (licence,
      // authorisation letter, storefront) + multipart overhead
      bodySizeLimit: "16mb",
    },
    // Server Action posts pass through the proxy, which only buffers this
    // much of a request body (10 MB by default)
    proxyClientMaxBodySize: "16mb",
  },
  images: {
    domains: ["api.dallalhoolee.com"],
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
