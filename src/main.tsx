import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/inter-tight/wght.css";
import "./styles.css";
import { App } from "./App.tsx";

// Without this the router updates late, and the search box, whose text lives in the address, drops fast typing
createRoot(document.getElementById("root")!).render(<StrictMode><BrowserRouter basename={import.meta.env.BASE_URL} useTransitions={false}><App /></BrowserRouter></StrictMode>);
