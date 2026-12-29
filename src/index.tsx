import React from "react";
import { createRoot } from "react-dom/client";

import Routes from "./pages/";

import "./theme.css";

const rootElement = document.getElementById("root");

if (rootElement) {
  createRoot(rootElement).render(<Routes />);
}
