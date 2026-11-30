import type { ReactNode } from "react";
import { useLocation } from "react-router";
import { ProductHydrationContext } from "./productHydrationContext";
import type { Product } from "./productTypes";

export function ProductHydrationProvider({
  products,
  initialPathname,
  children,
}: {
  products: readonly Product[] | null;
  initialPathname: string;
  children: ReactNode;
}) {
  const pathname = useLocation().pathname;
  return (
    <ProductHydrationContext value={pathname === initialPathname ? products : null}>
      {children}
    </ProductHydrationContext>
  );
}
