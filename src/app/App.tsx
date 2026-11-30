import { BrowserRouter, Route, Routes, StaticRouter } from "react-router";
import { ProductHydrationProvider } from "../features/products/ProductHydration";
import type { Product } from "../features/products/productTypes";
import { SiteLayout } from "../layouts/SiteLayout";
import { ArticleListPage } from "../pages/ArticleListPage";
import { ArticlePage } from "../pages/ArticlePage";
import { CataloguePage } from "../pages/CataloguePage";
import { CompanyPage } from "../pages/CompanyPage";
import { ContactsPage } from "../pages/ContactsPage";
import { DealersPage } from "../pages/DealersPage";
import { HomePage } from "../pages/HomePage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { ProductPage } from "../pages/ProductPage";

type AppProps = {
  serverPath?: string;
  initialPathname?: string;
  initialProducts?: readonly Product[] | null;
};

function App({ serverPath, initialPathname, initialProducts = null }: AppProps) {
  const routes = (
    <ProductHydrationProvider products={initialProducts} initialPathname={serverPath ?? initialPathname ?? "/"}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="catalogue" element={<CataloguePage />} />
          <Route path="catalogue/:slug" element={<ProductPage />} />
          <Route path="company" element={<CompanyPage />} />
          <Route path="science" element={<ArticleListPage />} />
          <Route path="science/:slug" element={<ArticlePage />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="gde-kupit" element={<DealersPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ProductHydrationProvider>
  );

  return serverPath
    ? <StaticRouter location={serverPath}>{routes}</StaticRouter>
    : <BrowserRouter>{routes}</BrowserRouter>;
}

export default App;
