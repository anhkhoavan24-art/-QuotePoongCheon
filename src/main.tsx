import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ThemeProvider } from "@/lib/theme";
import { TetProvider } from "@/lib/tet";
import { TetAmbientPetals } from "@/components/layout/TetDecorations";
import { Toaster } from "@/components/ui/sonner";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <TetProvider>
        <TetAmbientPetals />
        <App />
        <Toaster position="top-right" richColors closeButton />
      </TetProvider>
    </ThemeProvider>
  </StrictMode>,
);
