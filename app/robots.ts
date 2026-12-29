import type { MetadataRoute } from "next";

import { isProduction } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  // Test environments are never crawled
  if (!isProduction) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  const site = process.env.NEXT_PUBLIC_SITE_URL;
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private pages, with or without the locale / country prefix
      disallow: [
        "/account",
        "/dashboard",
        "/checkout",
        "/*/account",
        "/*/dashboard",
        "/*/checkout",
        "/*/*/account",
        "/*/*/dashboard",
        "/*/*/checkout",
      ],
    },
    ...(site && { host: site, sitemap: new URL("/sitemap.xml", site).toString() }),
  };
}
