import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/marcellus/latin-400.css";
import "@fontsource/mukta/latin-400.css";
import "@fontsource/mukta/latin-ext-400.css";
import "./index.css";
import { App } from "./App";
import { loadDraft } from "./lib/store";

await loadDraft();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
