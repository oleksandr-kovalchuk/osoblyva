import { expect } from "@playwright/test";

import { test } from "./fixtures";

/** Where a PNG keeps its width. */
const PNG_WIDTH_OFFSET = 16;

test("the manifest makes the app installable", async ({ page, request }) => {
  await page.goto("/sign-in");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    "href",
    /^\/apple-icon/,
  );

  // Without a session: the browser asks for these files before anyone signs in
  const response = await request.get("/manifest.webmanifest");
  const manifest = await response.json();
  expect(manifest).toMatchObject({
    name: "Особлива",
    lang: "uk",
    display: "standalone",
    start_url: "/",
    icons: [
      { sizes: "192x192", purpose: "any" },
      { sizes: "512x512", purpose: "any" },
      { sizes: "512x512", purpose: "maskable" },
    ],
  });
  for (const { src, sizes } of manifest.icons) {
    const icon = await request.get(src);
    expect(icon.headers()["content-type"]).toBe("image/png");
    const width = (await icon.body()).readUInt32BE(PNG_WIDTH_OFFSET);
    expect(`${width}x${width}`).toBe(sizes);
  }
});

test("search engines are asked to stay away", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toMatch(/User-Agent: \*\s+Disallow: \/\s*$/i);
});
