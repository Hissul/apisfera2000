import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { renderPage } from "../dist-ssr/entry-server.js";
import { articleSources } from "../src/features/articles/articleSources.ts";
import { localProducts } from "../src/features/products/localProducts.ts";
import {
  articleMetadata,
  articleSchemas,
  canonicalUrl,
  notFoundMetadata,
  organizationSchema,
  productMetadata,
  productSchemas,
  serializeJsonLd,
  staticMetadata,
} from "../src/app/seoMetadata.ts";

const dist = join(import.meta.dirname, "..", "dist");
const production = process.argv.includes("--production");
const paths = [
  ...Object.keys(staticMetadata),
  ...localProducts.map(({ slug }) => `/catalogue/${slug}`),
  ...articleSources.map(({ slug }) => `/science/${slug}`),
];

if (new Set(paths).size !== paths.length) {
  throw new Error("Duplicate public route in sitemap");
}

function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function replaceExactlyOne(html, pattern, replacement, label) {
  const matches = html.match(pattern);
  if (matches?.length !== 1) throw new Error(`Expected one ${label} in Vite HTML`);
  return html.replace(pattern, replacement);
}

const template = await readFile(join(dist, "index.html"), "utf8");

for (const pathname of [...paths, "/404"]) {
  const isNotFound = pathname === "/404";
  const product = pathname.startsWith("/catalogue/")
    ? localProducts.find(({ slug }) => pathname === `/catalogue/${slug}`)
    : null;
  const article = pathname.startsWith("/science/")
    ? articleSources.find(({ slug }) => pathname === `/science/${slug}`)
    : null;
  const metadata = isNotFound ? notFoundMetadata
    : product ? productMetadata(product)
      : article ? articleMetadata(article) : staticMetadata[pathname];
  if (!metadata) throw new Error(`Missing metadata for ${pathname}`);

  const schemas = pathname === "/" ? [organizationSchema]
    : product ? productSchemas(product)
      : article ? articleSchemas(article) : [];
  const { markup, products } = await renderPage(pathname);
  if (!markup.includes("<h1")) throw new Error(`Missing H1 in ${pathname}`);

  let html = replaceExactlyOne(
    template, /<title>[^<]*<\/title>/g,
    `<title>${escapeHtml(metadata.title)}</title>`, "title",
  );
  html = replaceExactlyOne(
    html, /<meta\s+name="description"\s+content="[^"]*"\s*\/>/g,
    `<meta name="description" content="${escapeHtml(metadata.description)}" />`,
    "description",
  );
  html = replaceExactlyOne(
    html, /<meta name="robots" content="noindex,nofollow" \/>/g,
    `<meta name="robots" content="${production && !isNotFound ? "index,follow" : "noindex,nofollow"}" />`,
    "robots",
  );
  const structuredData = schemas.length === 0 ? "" :
    `<script id="page-json-ld" type="application/ld+json">${serializeJsonLd(schemas.length === 1 ? schemas[0] : schemas)}</script>`;
  html = replaceExactlyOne(
    html, /<\/head>/g,
    `${isNotFound ? "" : `<link rel="canonical" href="${canonicalUrl(pathname)}" />`}${structuredData}</head>`,
    "head",
  );
  const dataScript = isNotFound
    ? '<script id="ssg-product-data" type="application/json">[]</script>'
    : products
      ? `<script id="ssg-product-data" type="application/json">${JSON.stringify(products).replaceAll("<", "\\u003c")}</script>`
      : "";
  html = replaceExactlyOne(
    html, /<div id="root"><\/div>/g,
    `<div id="root">${markup}</div>${dataScript}`,
    "React root",
  );
  const output = isNotFound ? join(dist, "404.html")
    : pathname === "/" ? join(dist, "index.html")
    : join(dist, pathname.slice(1), "index.html");
  await mkdir(join(output, ".."), { recursive: true });
  await writeFile(output, html, "utf8");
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

console.log(`Prerendered ${paths.length} pages (${production ? "production" : "preview"}).`);
