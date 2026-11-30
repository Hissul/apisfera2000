import type { Product } from "../features/products/productTypes";

export type SeoMetadata = { title: string; description: string };
export const siteOrigin = "https://apisfera2000.ru";
const siteName = "Аписфера 2000";

export const staticMetadata: Record<string, SeoMetadata> = {
  "/": {
    title: `${siteName} — продукция для пчеловодства`,
    description: "Аписфера 2000: продукция для пчеловодства, сведения о компании и способы связи.",
  },
  "/catalogue": {
    title: `Каталог продукции | ${siteName}`,
    description: "Каталог препаратов и кормовой добавки для пчеловодства компании «Аписфера 2000».",
  },
  "/company": {
    title: `О компании | ${siteName}`,
    description: "История, деятельность, научные разработки и производство компании «Аписфера 2000».",
  },
  "/contacts": {
    title: `Контакты | ${siteName}`,
    description: "Телефоны, электронная почта и сведения об оптовом заказе в компании «Аписфера 2000».",
  },
  "/gde-kupit": {
    title: `Где купить | ${siteName}`,
    description: "Интернет-магазины и розничные продавцы из списка компании «Аписфера 2000».",
  },
};

export const notFoundMetadata: SeoMetadata = {
  title: `Страница не найдена | ${siteName}`,
  description: "Запрошенная страница не найдена.",
};

export function normalizePathname(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}

export function canonicalUrl(pathname: string): string {
  return `${siteOrigin}${normalizePathname(pathname)}`;
}

export function productMetadata(product: Product): SeoMetadata {
  return {
    title: `${product.name} | ${siteName}`,
    description: [product.name, product.description, product.purpose].filter(Boolean).join(" — "),
  };
}

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteName,
  url: `${siteOrigin}/`,
  logo: `${siteOrigin}/images/apisfera-logo.jpg`,
};

export function productSchemas(product: Product): object[] {
  const url = canonicalUrl(`/catalogue/${product.slug}`);
  return [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Каталог", item: canonicalUrl("/catalogue") },
        { "@type": "ListItem", position: 2, name: product.name, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${url}#product`,
      name: product.name,
      ...(product.description ? { description: product.description } : {}),
      ...(product.image ? { image: canonicalUrl(product.image.src) } : {}),
      brand: { "@type": "Brand", name: siteName },
    },
  ];
}
