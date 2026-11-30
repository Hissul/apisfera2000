import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { localProducts } from "../src/features/products/localProducts.ts";
import { canonicalUrl, staticMetadata } from "../src/app/seoMetadata.ts";

const dist = join(import.meta.dirname, "..", "dist");
const production = process.argv.includes("--production");
const paths = [
  ...Object.keys(staticMetadata),
  ...localProducts.map(({ slug }) => `/catalogue/${slug}`),
];

if (new Set(paths).size !== paths.length) {
  throw new Error("Duplicate public route in sitemap");
}

const urls = paths.map((pathname) => `  <url><loc>${canonicalUrl(pathname)}</loc></url>`).join("\n");
await writeFile(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  "utf8",
);

await writeFile(
  join(dist, "robots.txt"),
  `User-agent: *\n${production ? "Allow: /" : "Disallow: /"}\nSitemap: https://apisfera2000.ru/sitemap.xml\n`,
  "utf8",
);

const indexPath = join(dist, "index.html");
const indexHtml = await readFile(indexPath, "utf8");
const noindexTag = '<meta name="robots" content="noindex,nofollow" />';
if (!indexHtml.includes(noindexTag)) {
  throw new Error("Expected default noindex tag in built HTML");
}
if (production) {
  await writeFile(indexPath, indexHtml.replace(noindexTag, '<meta name="robots" content="index,follow" />'), "utf8");
}

console.log(`SEO files generated for ${paths.length} routes (${production ? "production" : "preview"}).`);
