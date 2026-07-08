import { useEffect } from "react";

export function ThemeProvider({ children }) {
  useEffect(() => {
    const root = window.document.documentElement;

    root.classList.remove("dark");
    root.classList.add("light");
  }, []);

  return children;
}
