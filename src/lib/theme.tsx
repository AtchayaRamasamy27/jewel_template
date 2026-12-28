import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { colorVars, defaultCollection, findCollection } from "./content";

const PreviewContext = createContext<(id: string | null) => void>(() => {});

/** Lets a component tint the whole site while something is hovered. */
export const useColorPreview = () => useContext(PreviewContext);

/** Picks the active collection from the URL and puts its colours on <html>. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [preview, setPreview] = useState<string | null>(null);
  const routeId = pathname.match(/^\/collections\/([^/]+)/)?.[1];
  const active = findCollection(preview ?? routeId) ?? defaultCollection;

  useEffect(() => setPreview(null), [pathname]);

  useEffect(() => {
    for (const [name, value] of Object.entries(colorVars(active)))
      document.documentElement.style.setProperty(name, String(value));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", active.colors.bg);
  }, [active]);

  return <PreviewContext.Provider value={setPreview}>{children}</PreviewContext.Provider>;
}
