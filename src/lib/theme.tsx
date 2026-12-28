import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { colorVars, type Collection, type Mode } from "./content";
import { useShop } from "./store";

interface Theme {
  mode: Mode;
  toggleMode: () => void;
  /** The collection colouring pages that do not belong to one, such as the home page. */
  chosen: Collection;
  choose: (collectionId: string) => void;
  /** Tints the whole site with a collection while it is hovered. */
  preview: (collectionId: string | null) => void;
}
const ThemeContext = createContext<Theme | null>(null);

export const useTheme = () => {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("useTheme must be used inside ThemeProvider");
  return theme;
};

// index.html sets the first mode before anything is painted: the saved choice, otherwise dark.
const initialMode = (): Mode => (document.documentElement.dataset.mode === "light" ? "light" : "dark");

/** Puts the active collection's colours, in the active mode, on <html>. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { site, collections } = useShop();
  const { pathname } = useLocation();
  const [mode, setMode] = useState(initialMode);
  const [chosenId, choose] = useState(site.defaultCollection);
  const [previewId, preview] = useState<string | null>(null);

  const find = (id?: string | null) => collections.find((c) => c.id === id);
  const chosen = find(chosenId) ?? find(site.defaultCollection) ?? collections[0];
  const active = find(previewId) ?? find(pathname.match(/^\/collections\/([^/]+)/)?.[1]) ?? chosen;

  useEffect(() => preview(null), [pathname]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.mode = mode;
    for (const [name, value] of Object.entries(colorVars(active, mode))) root.style.setProperty(name, String(value));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", active[mode].bg);
  }, [active, mode]);

  const toggleMode = () => {
    const next = mode === "dark" ? "light" : "dark";
    setMode(next);
    try {
      localStorage.setItem("mode", next);
    } catch {
      // Storage can be blocked; the choice then lasts for this visit only.
    }
  };

  return <ThemeContext.Provider value={{ mode, toggleMode, chosen, choose, preview }}>{children}</ThemeContext.Provider>;
}
