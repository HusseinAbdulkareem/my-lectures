import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "@/components/layout/theme-provider.jsx";
import { ContextProvider } from "@/hooks/Context";
import { queryClient } from "@/lib/queryClient";
import "@fontsource-variable/noto-sans-arabic";
import "./styles/globals.css";
import App from "./app/App.jsx";

createRoot(document.getElementById("root")).render(
  <ThemeProvider defaultTheme="light" storageKey="theme">
    <ContextProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
          <Toaster position="top-right" richColors />
        </BrowserRouter>
      </QueryClientProvider>
    </ContextProvider>
  </ThemeProvider>,
);
