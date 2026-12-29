import React from "react";
import { createRoot } from "react-dom/client";

import Routes from "./pages/";
import { startClickTracking } from "./analytics";
import { applyStoredTheme } from "./theme";

import "@fontsource/nunito-sans/latin-400.css";
import "@fontsource/nunito-sans/latin-700.css";
import "@fontsource/nunito-sans/latin-900.css";
import "./theme.css";

applyStoredTheme();
startClickTracking();

const rootElement = document.getElementById("root");

if (rootElement) {
  createRoot(rootElement).render(<Routes />);
}
