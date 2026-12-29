import * as ReactDOMNamespace from "./node_modules/react-dom";
import ReactDOMClient from "react-dom/client";

const reactDOM = ReactDOMNamespace.createPortal
  ? ReactDOMNamespace
  : ReactDOMNamespace.default;

export const createRoot = ReactDOMClient.createRoot;
export const hydrateRoot = ReactDOMClient.hydrateRoot;
export const __DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE =
  reactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
export const browser = reactDOM.browser;
export const createPortal = reactDOM.createPortal;
export const flushSync = reactDOM.flushSync;
export const preconnect = reactDOM.preconnect;
export const prefetchDNS = reactDOM.prefetchDNS;
export const preinit = reactDOM.preinit;
export const preinitModule = reactDOM.preinitModule;
export const preload = reactDOM.preload;
export const preloadModule = reactDOM.preloadModule;
export const requestFormReset = reactDOM.requestFormReset;
export const unstable_batchedUpdates = reactDOM.unstable_batchedUpdates;
export const useFormState = reactDOM.useFormState;
export const useFormStatus = reactDOM.useFormStatus;
export const version = reactDOM.version;

export default reactDOM;
