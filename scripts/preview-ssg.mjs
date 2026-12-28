import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { articleSources } from "../src/features/articles/articleSources.ts";
import { localProducts } from "../src/features/products/localProducts.ts";
import { staticMetadata } from "../src/app/seoMetadata.ts";

const dist = resolve(import.meta.dirname, "..", "dist");
const paths = new Set([
  ...Object.keys(staticMetadata),
  ...localProducts.map(({ slug }) => `/catalogue/${slug}`),
  ...articleSources.map(({ slug }) => `/science/${slug}`),
]);
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};
const port = Number(process.env.PORT ?? 4173);

createServer(async (request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  if (pathname.includes("\\") || pathname.split("/").some((part) => part === "..")) {
    response.writeHead(400).end();
    return;
  }

  if (pathname === "/index.html" || pathname.endsWith("/index.html")) {
    response.writeHead(301, { Location: pathname.replace(/\/index\.html$/, "") || "/" }).end();
    return;
  }
  if (pathname.length > 1 && pathname.endsWith("/")) {
    response.writeHead(301, { Location: pathname.replace(/\/+$/, "") || "/" }).end();
    return;
  }

  const route = pathname.replace(/\/+$/, "") || "/";
  const filename = paths.has(route)
    ? join(dist, route === "/" ? "index.html" : join(route.slice(1), "index.html"))
    : join(dist, pathname.slice(1));
  if (filename !== dist && !filename.startsWith(`${dist}${sep}`)) {
    response.writeHead(400).end();
    return;
  }

  try {
    const data = await readFile(filename);
    response.writeHead(200, { "Content-Type": mime[extname(filename)] ?? "application/octet-stream" });
    response.end(request.method === "HEAD" ? undefined : data);
  } catch {
    const notFound = extname(pathname) ? null : await readFile(join(dist, "404.html"));
    response.writeHead(404, { "Content-Type": notFound ? mime[".html"] : mime[".txt"] });
    response.end(notFound ?? "Not found");
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`SSG preview: http://127.0.0.1:${port}/`);
});
