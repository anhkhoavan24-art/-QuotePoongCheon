import { useCallback, useEffect, useState, type ReactNode } from "react";
import { TetContext } from "@/lib/tet-context";

const STORAGE_KEY = "qpc-tet-mode";

function readInitialTet(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "off") return false;
    if (saved === "on") return true;
  } catch {
    // Ignore storage access errors.
  }
  return true;
}

export function TetProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState<boolean>(readInitialTet);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("tet", enabled);
  }, [enabled]);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
      } catch {
        // Ignore storage write errors.
      }
      return next;
    });
  }, []);

  return (
    <TetContext.Provider value={{ enabled, toggle }}>
      {children}
    </TetContext.Provider>
  );
}
