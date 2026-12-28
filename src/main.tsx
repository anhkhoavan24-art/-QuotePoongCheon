import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ThemeProvider } from "@/lib/theme";
import { TetProvider } from "@/lib/tet";
import { QuoteCartProvider } from "@/lib/quote-cart";
import { TetAmbientPetals } from "@/components/layout/TetDecorations";
import { Toaster } from "@/components/ui/sonner";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <TetProvider>
        <QuoteCartProvider>
          <TetAmbientPetals />
          <App />
          <Toaster position="bottom-right" richColors closeButton />
        </QuoteCartProvider>
      </TetProvider>
    </ThemeProvider>
  </StrictMode>,
);
