import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import { articleSources } from "../src/features/articles/articleSources.ts";
import { onlineStores, retailDealers } from "../src/features/dealers/dealerData.ts";
import { localProducts } from "../src/features/products/localProducts.ts";
import {
  articleMetadata,
  articleSchemas,
  canonicalUrl,
  organizationSchema,
  productMetadata,
  productSchemas,
  staticMetadata,
} from "../src/app/seoMetadata.ts";

const production = process.argv.includes("--production");
const routes = [
  ...Object.entries(staticMetadata).map(([pathname, metadata]) => ({ pathname, metadata })),
  ...localProducts.map((product) => ({
    pathname: `/catalogue/${product.slug}`,
    metadata: productMetadata(product),
    product,
  })),
  ...articleSources.map((article) => ({
    pathname: `/science/${article.slug}`,
    metadata: articleMetadata(article),
    article,
  })),
];
const readOutput = (pathname) => readFile(new URL(
  pathname === "/" ? "../dist/index.html" : `../dist${pathname}/index.html`,
  import.meta.url,
), "utf8");
const matching = (html, pattern) => [...html.matchAll(pattern)].map((match) => match[1]);
const unescapeHtml = (value) => value.replaceAll("&quot;", '"').replaceAll("&amp;", "&")
  .replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&#x27;", "'");

test(`SSG: пятнадцать маршрутов имеют собственный HTML (${production ? "production" : "preview"})`, async () => {
  const titles = new Set();
  const bodies = new Set();
  assert.equal(routes.length, 15);
  for (const { pathname, metadata, product, article } of routes) {
    const html = await readOutput(pathname);
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
    assert.ok(main, `No main content: ${pathname}`);
    assert.equal(matching(html, /<title>([^<]*)<\/title>/g).length, 1, pathname);
    assert.equal(unescapeHtml(matching(html, /<title>([^<]*)<\/title>/g)[0]), metadata.title, pathname);
    assert.deepEqual(
      matching(html, /<meta name="description" content="([^"]*)" \/>/g).map(unescapeHtml),
      [metadata.description], pathname,
    );
    assert.deepEqual(matching(html, /<link rel="canonical" href="([^"]*)" \/>/g), [canonicalUrl(pathname)], pathname);
    assert.deepEqual(
      matching(html, /<meta name="robots" content="([^"]*)" \/>/g),
      [production ? "index,follow" : "noindex,nofollow"], pathname,
    );
    assert.equal(matching(main, /<h1\b[^>]*>([\s\S]*?)<\/h1>/g).length, 1, pathname);
    assert.ok(!main.includes("Загрузка продукции"), pathname);
    assert.ok(!main.includes("Загрузка информации о продукте"), pathname);
    assert.ok(main.length > 500, `Too little content: ${pathname}`);
    assert.match(html, /<script type="module"[^>]+src="\/assets\//);
    assert.match(html, /<link rel="stylesheet"[^>]+href="\/assets\//);
    titles.add(metadata.title);
    bodies.add(main);

    const schemas = matching(html, /<script id="page-json-ld" type="application\/ld\+json">([\s\S]*?)<\/script>/g);
    if (pathname === "/") assert.deepEqual(schemas.map(JSON.parse), [organizationSchema]);
    else if (product) assert.deepEqual(schemas.map(JSON.parse), [productSchemas(product)]);
    else if (article) {
      assert.deepEqual(schemas.map(JSON.parse), [articleSchemas(article)], pathname);
      const [breadcrumbs, details] = JSON.parse(schemas[0]);
      assert.equal(details.headline, unescapeHtml(matching(main, /<h1\b[^>]*>([^<]*)<\/h1>/g)[0]));
      assert.equal(details.url, canonicalUrl(pathname));
      assert.equal(details.mainEntityOfPage["@id"], canonicalUrl(pathname));
      assert.equal(details.description, metadata.description);
      assert.equal(breadcrumbs.itemListElement[2].name, article.title);
      assert.deepEqual(details.author.map(({ name }) => name), article.authorNames);
      assert.ok(!("datePublished" in details) && !("dateModified" in details));
      assert.ok(!schemas[0].includes(article.checkedAt));
    }
    else assert.deepEqual(schemas, []);

    const initialData = matching(html, /<script id="ssg-product-data" type="application\/json">([\s\S]*?)<\/script>/g);
    if (pathname === "/" || pathname === "/catalogue" || product) {
      assert.equal(initialData.length, 1, pathname);
      assert.equal(JSON.parse(initialData[0]).length, localProducts.length, pathname);
    } else assert.equal(initialData.length, 0, pathname);

    if (product) {
      for (const fact of [product.name, product.description, product.purpose, product.keyFact?.value,
        product.composition, product.application]) {
        if (fact) assert.ok(unescapeHtml(main).includes(fact), `${pathname}: ${fact}`);
      }
      if (product.instruction) assert.ok(main.includes(product.instruction.href), pathname);
      for (const asset of [product.instruction?.href, product.image?.src]) {
        if (asset) assert.ok((await stat(new URL(`../dist${asset}`, import.meta.url))).size > 0, asset);
      }
    }
    if (pathname === "/catalogue") {
      for (const item of localProducts) assert.ok(main.includes(item.name), item.name);
    }
    if (pathname === "/gde-kupit") {
      for (const store of onlineStores) assert.ok(unescapeHtml(main).includes(store.name), store.name);
      for (const dealer of retailDealers) {
        const visibleName = dealer.name ?? "Название продавца не указано в источнике";
        assert.ok(unescapeHtml(main).includes(visibleName), visibleName);
      }
    }
    if (pathname === "/science") {
      for (const source of articleSources) assert.ok(main.includes(source.title), source.slug);
    }
    if (article) {
      const raw = await readFile(new URL(`../src/features/articles/content/${article.slug}.txt`, import.meta.url), "utf8");
      const sourceLines = raw.split(/\r?\n/);
      assert.equal(sourceLines[0], article.originalTitle ?? article.title, article.slug);
      const rendered = unescapeHtml(main).replace(/<[^>]*>/g, "");
      assert.deepEqual(matching(main, /<h1\b[^>]*>([^<]*)<\/h1>/g).map(unescapeHtml), [article.title]);
      assert.ok(main.includes(`aria-current="page">${article.title}</li>`), `${article.slug}: breadcrumb title`);
      for (const line of sourceLines.slice(1).filter((line) => line.trim())) {
        const text = line.replace(/^-\s*/, "");
        assert.ok(rendered.includes(text), `${article.slug}: missing source line starting ${text.slice(0, 70)}`);
      }
      const headingIndexes = {
        "27-disinfection": { h2: [8, 15, 30, 49], h3: [] },
        "26-varroatoz": { h2: [24, 28, 76], h3: [41, 47] },
        "25-apistim-stumulator": { h2: [14], h3: [] },
        "24-amitraz-dlya-lecheniya-pchel": { h2: [23], h3: [] },
      };
      for (const level of ["h2", "h3"]) {
        assert.deepEqual(
          matching(main, new RegExp(`<${level}\\b[^>]*>([^<]*)<\\/${level}>`, "g")).map(unescapeHtml),
          headingIndexes[article.slug][level].map((index) => sourceLines[index]),
          `${article.slug}: ${level}`,
        );
      }
    }
  }
  assert.equal(titles.size, 15);
  assert.equal(bodies.size, 15);
});

test("SSG: sitemap и robots соответствуют режиму сборки", async () => {
  const sitemap = await readFile(new URL("../dist/sitemap.xml", import.meta.url), "utf8");
  const robots = await readFile(new URL("../dist/robots.txt", import.meta.url), "utf8");
  assert.deepEqual(matching(sitemap, /<loc>([^<]*)<\/loc>/g), routes.map(({ pathname }) => canonicalUrl(pathname)));
  assert.match(robots, production ? /Allow: \/(?:\n|\r\n)/ : /Disallow: \/(?:\n|\r\n)/);
  assert.match(robots, /Sitemap: https:\/\/apisfera2000\.ru\/sitemap\.xml/);
});

test("SSG: страница 404 не индексируется и сохраняет гидратацию", async () => {
  const html = await readFile(new URL("../dist/404.html", import.meta.url), "utf8");
  assert.match(html, /<title>Страница не найдена \| Аписфера 2000<\/title>/);
  assert.match(html, /<h1[^>]*>Страница не найдена<\/h1>/);
  assert.deepEqual(matching(html, /<meta name="robots" content="([^"]*)" \/>/g), ["noindex,nofollow"]);
  assert.equal(matching(html, /<link rel="canonical"/g).length, 0);
  assert.equal(matching(html, /id="page-json-ld"/g).length, 0);
  assert.match(html, /<script id="ssg-product-data" type="application\/json">\[\]<\/script>/);
  assert.match(html, /<script type="module"[^>]+src="\/assets\//);
});
