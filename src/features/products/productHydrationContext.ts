import { createContext, useContext } from "react";
import type { Product } from "./productTypes";

export const ProductHydrationContext = createContext<readonly Product[] | null>(null);

export function useHydratedProducts() {
  return useContext(ProductHydrationContext);
}
