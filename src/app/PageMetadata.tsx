import { useEffect } from "react";
import { useLocation, useMatch } from "react-router";
import { productRepository } from "../features/products/productRepository";
import { useHydratedProducts } from "../features/products/productHydrationContext";
import { articleSources } from "../features/articles/articleSources";
import {
  articleMetadata,
  articleSchemas,
  canonicalUrl,
  normalizePathname,
  notFoundMetadata,
  organizationSchema,
  productMetadata,
  productSchemas,
  serializeJsonLd,
  staticMetadata,
  type SeoMetadata,
} from "./seoMetadata";

function setMetadata(metadata: SeoMetadata, pathname: string | null, schemas: readonly object[] = []) {
  document.title = metadata.title;
  document.querySelector<HTMLMetaElement>('meta[name="description"]')
    ?.setAttribute("content", metadata.description);

  let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (!robots) {
    robots = document.createElement("meta");
    robots.name = "robots";
    document.head.append(robots);
  }
  robots.content = pathname && window.location.hostname === "apisfera2000.ru"
    ? "index,follow" : "noindex,nofollow";

  document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.remove();
  if (pathname) {
    const canonical = document.createElement("link");
    canonical.rel = "canonical";
    canonical.href = canonicalUrl(pathname);
    document.head.append(canonical);
  }

  document.getElementById("page-json-ld")?.remove();
  if (schemas.length > 0) {
    const script = document.createElement("script");
    script.id = "page-json-ld";
    script.type = "application/ld+json";
    script.textContent = serializeJsonLd(schemas.length === 1 ? schemas[0] : schemas);
    document.head.append(script);
  }
}

export function PageMetadata() {
  const { pathname } = useLocation();
  const productSlug = useMatch("/catalogue/:slug")?.params.slug;
  const articleSlug = useMatch("/science/:slug")?.params.slug;
  const initialProducts = useHydratedProducts();

  useEffect(() => {
    const normalizedPathname = normalizePathname(pathname);
    const metadata = staticMetadata[normalizedPathname];
    if (metadata) {
      setMetadata(metadata, normalizedPathname, normalizedPathname === "/" ? [organizationSchema] : []);
      return;
    }

    if (articleSlug) {
      const article = articleSources.find((item) => item.slug === articleSlug);
      if (article) setMetadata(articleMetadata(article), `/science/${article.slug}`, articleSchemas(article));
      else setMetadata(notFoundMetadata, null);
      return;
    }

    if (!productSlug) {
      setMetadata(notFoundMetadata, null);
      return;
    }

    if (initialProducts) {
      const product = initialProducts.find((item) => item.slug === productSlug);
      if (product) {
        setMetadata(productMetadata(product), `/catalogue/${product.slug}`, productSchemas(product));
      } else {
        setMetadata(notFoundMetadata, null);
      }
      return;
    }

    let active = true;
    setMetadata({
      title: "Продукция | Аписфера 2000",
      description: "Сведения о продукции компании «Аписфера 2000».",
    }, null);
    productRepository.getBySlug(productSlug).then(
      (product) => {
        if (!active) return;
        if (!product) {
          setMetadata(notFoundMetadata, null);
          return;
        }
        setMetadata(productMetadata(product), `/catalogue/${product.slug}`, productSchemas(product));
      },
      () => {
        if (active) {
          setMetadata({
            title: "Не удалось загрузить продукт | Аписфера 2000",
            description: "Не удалось загрузить информацию о продукте.",
          }, null);
        }
      },
    );
    return () => { active = false; };
  }, [pathname, productSlug, articleSlug, initialProducts]);

  return null;
}
