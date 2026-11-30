import { renderToString } from "react-dom/server";
import App from "./app/App";
import { productRepository } from "./features/products/productRepository";

export async function renderPage(pathname: string) {
  const needsProducts = pathname === "/" || pathname === "/catalogue"
    || pathname.startsWith("/catalogue/");
  const products = needsProducts ? await productRepository.list() : null;

  if (pathname.startsWith("/catalogue/")
    && !products?.some((product) => `/catalogue/${product.slug}` === pathname)) {
    throw new Error(`Cannot prerender unknown product: ${pathname}`);
  }

  return {
    markup: renderToString(<App serverPath={pathname} initialProducts={products} />),
    products,
  };
}
