import * as ReactDOM from "../node_modules/react-dom";
import ReactDOMClient from "react-dom/client";

const createRoot = ReactDOMClient.createRoot;
const hydrateRoot = ReactDOMClient.hydrateRoot;

export * from "../node_modules/react-dom";
export { createRoot, hydrateRoot };
export default ReactDOM;
