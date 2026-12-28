import { createContext, useContext } from "react";

export type TetContextValue = {
  enabled: boolean;
  toggle: () => void;
};

export const TetContext = createContext<TetContextValue | null>(null);

export function useTet(): TetContextValue {
  const ctx = useContext(TetContext);
  if (!ctx) {
    return { enabled: true, toggle: () => {} };
  }
  return ctx;
}
