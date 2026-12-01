import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { articleSources } from "../src/features/articles/articleSources.ts";
import { localProducts } from "../src/features/products/localProducts.ts";
import {
  articleMetadata,
  articleSchemas,
  canonicalUrl,
  notFoundMetadata,
  productMetadata,
  productSchemas,
  serializeJsonLd,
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

test("статьи имеют индивидуальные описания и достоверные структурированные данные", () => {
  const descriptions = articleSources.map((article) => articleMetadata(article).description);
  assert.equal(new Set(descriptions).size, 4);
  for (const article of articleSources) {
    const url = canonicalUrl(`/science/${article.slug}`);
    const metadata = articleMetadata(article);
    assert.equal(metadata.description, article.seoDescription);
    assert.ok(metadata.description.length >= 120 && metadata.description.length <= 180, article.slug);
    assert.ok(!metadata.description.startsWith("Статья «"), article.slug);
    const [breadcrumbs, details] = articleSchemas(article);
    assert.equal(breadcrumbs["@type"], "BreadcrumbList");
    assert.deepEqual(breadcrumbs.itemListElement.map(({ position, name, item }) => ({ position, name, item })), [
      { position: 1, name: "Главная", item: canonicalUrl("/") },
      { position: 2, name: "Статьи о пчеловодстве", item: canonicalUrl("/science") },
      { position: 3, name: article.title, item: url },
    ]);
    assert.equal(details["@type"], "Article");
    assert.equal(details["@id"], `${url}#article`);
    assert.equal(details.headline, article.title);
    assert.equal(details.description, metadata.description);
    assert.equal(details.url, url);
    assert.equal(details.mainEntityOfPage["@id"], url);
    assert.equal(details.publisher.name, "Аписфера 2000");
    assert.deepEqual(details.author?.map(({ name }) => name), article.authorNames);
    for (const field of ["datePublished", "dateModified", "image", "aggregateRating", "review"]) {
      assert.ok(!(field in details), `${article.slug}: unexpected ${field}`);
    }
    assert.ok(!JSON.stringify(details).includes(article.checkedAt), article.slug);
  }
  const unsafe = { "@type": "Article", headline: "</script><script>alert(1)</script>" };
  const serialized = serializeJsonLd(unsafe);
  assert.ok(!serialized.includes("</script>"));
  assert.deepEqual(JSON.parse(serialized), unsafe);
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
