import React from "react";
import { createRoot } from "react-dom/client";

import "./config/firebase_init";
import Routes from "./pages/";

import "antd/dist/antd.min.css";
import "emoji-mart/css/emoji-mart.css";
import "./theme.css";

const rootElement = document.getElementById("root");

if (rootElement) {
  createRoot(rootElement).render(<Routes />);
}
