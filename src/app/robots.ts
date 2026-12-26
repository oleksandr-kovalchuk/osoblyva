import type { MetadataRoute } from "next";

/** A private diary: there is nothing here to find. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
