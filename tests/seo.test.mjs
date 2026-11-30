import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { articleSources } from "../src/features/articles/articleSources.ts";
import { localProducts } from "../src/features/products/localProducts.ts";
import {
  articleMetadata,
  canonicalUrl,
  notFoundMetadata,
  productMetadata,
  productSchemas,
  staticMetadata,
} from "../src/app/seoMetadata.ts";

const publicPaths = [
  ...Object.keys(staticMetadata),
  ...localProducts.map(({ slug }) => `/catalogue/${slug}`),
  ...articleSources.map(({ slug }) => `/science/${slug}`),
];

test("каждая публичная страница имеет уникальные метаданные и canonical", () => {
  const metadata = [
    ...Object.values(staticMetadata),
    ...localProducts.map(productMetadata),
    ...articleSources.map(articleMetadata),
  ];
  assert.equal(publicPaths.length, 15);
  assert.equal(new Set(publicPaths).size, publicPaths.length);
  assert.equal(new Set(metadata.map(({ title }) => title)).size, metadata.length);
  assert.equal(new Set(metadata.map(({ description }) => description)).size, metadata.length);
  assert.ok(metadata.every(({ title, description }) => title && description));
  assert.ok(publicPaths.every((path) => canonicalUrl(path).startsWith("https://apisfera2000.ru/")));
  assert.equal(canonicalUrl("/catalogue/teda/"), canonicalUrl("/catalogue/teda"));
  assert.ok(!publicPaths.includes("/test-404"));
  assert.ok(notFoundMetadata.title);
});

test("структурированные данные не содержат предложений и вымышленных цен", () => {
  for (const product of localProducts) {
    const [breadcrumbs, details] = productSchemas(product);
    assert.equal(breadcrumbs["@type"], "BreadcrumbList");
    assert.equal(details["@type"], "Product");
    assert.equal(details.name, product.name);
    assert.ok(!("offers" in details));
    assert.ok(!("aggregateRating" in details));
  }
});

test("sitemap содержит только существующие маршруты, robots указывает sitemap", async () => {
  const sitemap = await readFile(new URL("../dist/sitemap.xml", import.meta.url), "utf8");
  const robots = await readFile(new URL("../dist/robots.txt", import.meta.url), "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.ok(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.deepEqual(urls, publicPaths.map(canonicalUrl));
  assert.ok(!sitemap.includes("<lastmod>"));
  assert.ok(!sitemap.includes(".pdf"));
  assert.ok(!sitemap.includes("test-404"));
  assert.match(robots, /Sitemap: https:\/\/apisfera2000\.ru\/sitemap\.xml/);
  assert.match(robots, /(?:Allow|Disallow): \//);
});
