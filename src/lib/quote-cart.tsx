import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { MaterialWithRelations } from "@/lib/domain";
import {
  QuoteCartContext,
  type QuoteLineItem,
} from "@/lib/quote-cart-context";

const STORAGE_KEY = "qpc-quote-draft-v1";

function loadStoredItems(): QuoteLineItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is QuoteLineItem =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as QuoteLineItem).quantity === "number" &&
        (item as QuoteLineItem).quantity > 0 &&
        Boolean((item as QuoteLineItem).material?.id),
    );
  } catch {
    return [];
  }
}

export function QuoteCartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<QuoteLineItem[]>(loadStoredItems);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota/access errors.
    }
  }, [items]);

  const idSet = useMemo(
    () => new Set(items.map((item) => item.material.id)),
    [items],
  );

  const hasItem = useCallback(
    (materialId: string) => idSet.has(materialId),
    [idSet],
  );

  const addItem = useCallback(
    (material: MaterialWithRelations, quantity = 1) => {
      const safeQty = Math.max(1, Math.floor(quantity));
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.material.id === material.id);
        if (idx >= 0) {
          return prev.map((entry, i) =>
            i === idx
              ? { material, quantity: entry.quantity + safeQty }
              : entry,
          );
        }
        return [...prev, { material, quantity: safeQty }];
      });
    },
    [],
  );

  const setQuantity = useCallback((materialId: string, quantity: number) => {
    const safeQty = Math.floor(quantity);
    if (!Number.isFinite(safeQty) || safeQty <= 0) {
      setItems((prev) => prev.filter((i) => i.material.id !== materialId));
      return;
    }
    setItems((prev) =>
      prev.map((entry) =>
        entry.material.id === materialId
          ? { ...entry, quantity: Math.min(safeQty, 999999) }
          : entry,
      ),
    );
  }, []);

  const removeItem = useCallback((materialId: string) => {
    setItems((prev) => prev.filter((i) => i.material.id !== materialId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const totalAmount = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.material.currentUnitPrice * item.quantity,
        0,
      ),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      totalItems,
      totalAmount,
      hasItem,
      addItem,
      setQuantity,
      removeItem,
      clear,
    }),
    [items, totalItems, totalAmount, hasItem, addItem, setQuantity, removeItem, clear],
  );

  return (
    <QuoteCartContext.Provider value={value}>
      {children}
    </QuoteCartContext.Provider>
  );
}
