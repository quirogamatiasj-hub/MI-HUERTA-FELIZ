import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

const publicUrl = new URL("/", window.location.href).href;
document.querySelector('link[rel="canonical"]')?.setAttribute("href", publicUrl);
document.querySelector('meta[property="og:url"]')?.setAttribute("content", publicUrl);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
