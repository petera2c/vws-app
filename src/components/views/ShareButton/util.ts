import { message } from "../../../antdMessage";
import { trackEvent } from "../../../analytics";

export const copyShareLink = async (path: string) => {
  let origin = "https://www.ventwithstrangers.com";
  if (process.env.NODE_ENV === "development") origin = window.location.origin;
  await navigator.clipboard.writeText(origin + path);
  trackEvent("share");
  message.success("Copied Successfully");
};
