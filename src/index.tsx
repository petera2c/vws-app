import React from "react";
import { createRoot } from "react-dom/client";

import Routes from "./pages/";
import { applyStoredTheme } from "./theme";

import "./theme.css";

applyStoredTheme();

const rootElement = document.getElementById("root");

if (rootElement) {
  createRoot(rootElement).render(<Routes />);
}
