import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "@fontsource/corben/700.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght-italic.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "./tokens.css";
import "./styles.css";
import { App } from "./App.tsx";
import { applyTheme, savedTheme } from "./theme.ts";

applyTheme(savedTheme());

// Without this the router updates late, and the search box, whose text lives in the address, drops fast typing
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL} useTransitions={false}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
