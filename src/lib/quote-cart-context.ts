import { createContext, useContext } from "react";
import type { MaterialWithRelations } from "@/lib/domain";

export type QuoteLineItem = {
  material: MaterialWithRelations;
  quantity: number;
};

export type QuoteCartContextValue = {
  items: QuoteLineItem[];
  totalItems: number;
  totalAmount: number;
  hasItem: (materialId: string) => boolean;
  addItem: (material: MaterialWithRelations, quantity?: number) => void;
  setQuantity: (materialId: string, quantity: number) => void;
  removeItem: (materialId: string) => void;
  clear: () => void;
};

export const QuoteCartContext = createContext<QuoteCartContextValue | null>(
  null,
);

export function useQuoteCart(): QuoteCartContextValue {
  const ctx = useContext(QuoteCartContext);
  if (!ctx) {
    return {
      items: [],
      totalItems: 0,
      totalAmount: 0,
      hasItem: () => false,
      addItem: () => {},
      setQuantity: () => {},
      removeItem: () => {},
      clear: () => {},
    };
  }
  return ctx;
}
