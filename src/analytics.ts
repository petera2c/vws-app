const clickTracking = { started: false };

const canTrack = () =>
  process.env.NODE_ENV !== "development" && Boolean(window.gtag);

export const trackEvent = (
  name: string,
  params?: Record<string, string | number | boolean>
) => {
  if (!canTrack() || !window.gtag) return;
  window.gtag("event", name, params);
};

const featureFromPath = (pathname: string) => {
  if (
    pathname === "/" ||
    pathname === "/recent" ||
    pathname === "/my-feed" ||
    pathname.startsWith("/vent/")
  ) {
    return "vents";
  }
  if (pathname.startsWith("/vent-to-strangers") || pathname === "/birthday-post") {
    return "post_vent";
  }
  if (pathname.startsWith("/chat-with-strangers")) return "video_chat";
  if (pathname.startsWith("/chat")) return "inbox";
  if (pathname.startsWith("/people-online")) return "people_online";
  if (pathname.startsWith("/make-friends")) return "make_friends";
  if (pathname.startsWith("/quote-contest")) return "quote_contest";
  if (pathname.startsWith("/feel-good-quotes-month")) return "feel_good_quotes";
  if (pathname.startsWith("/rewards")) return "rewards";
  if (pathname.startsWith("/search")) return "search";
  if (pathname.startsWith("/subscribe") || pathname === "/subscription-successful") {
    return "subscribe";
  }
  if (pathname.startsWith("/tags")) return "tags";
  if (pathname.startsWith("/notifications")) return "notifications";
  if (
    pathname.startsWith("/account") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/avatar") ||
    pathname.startsWith("/settings")
  ) {
    return "account";
  }
  if (pathname === "/vent-chat") return "vent_chat";
  if (pathname === "/vent-anonymously") return "vent_anonymously";
  if (pathname === "/venting-websites") return "venting_websites";
  if (pathname === "/omegle-alternative") return "omegle_alternative";
  if (
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/verified-email"
  ) {
    return "auth";
  }
  return "other";
};

export const trackPageView = (pagePath: string) => {
  trackEvent("page_view", {
    page_path: pagePath,
    feature: featureFromPath(pagePath),
  });
};

const isPrivateLink = (pathname: string) =>
  pathname.startsWith("/vent/") ||
  pathname.startsWith("/profile") ||
  pathname.startsWith("/tags/");

const clickableElement = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return null;
  const element = target.closest(
    "a, button, [role='button'], input, textarea, select, label"
  );
  if (element instanceof HTMLElement) return element;
  return null;
};

const shortLabel = (element: HTMLElement, linkPath: string) => {
  const fromAttribute =
    element.getAttribute("aria-label") ||
    element.getAttribute("title") ||
    element.getAttribute("alt") ||
    "";
  if (fromAttribute) return fromAttribute.slice(0, 40);

  const imageAlt = element.querySelector("img")?.getAttribute("alt");
  if (imageAlt) return imageAlt.slice(0, 40);

  if (linkPath && isPrivateLink(linkPath)) return "";

  const text = (element.innerText || "").replace(/\s+/g, " ").trim();
  if (!text || text.length > 40) return "";
  return text;
};

const linkPath = (element: HTMLElement) => {
  const anchor =
    element instanceof HTMLAnchorElement ? element : element.closest("a");
  if (!(anchor instanceof HTMLAnchorElement) || !anchor.href) return "";
  try {
    const url = new URL(anchor.href, window.location.origin);
    if (url.origin !== window.location.origin) return url.hostname;
    return url.pathname;
  } catch {
    return "";
  }
};

export const startClickTracking = () => {
  if (clickTracking.started) return;
  clickTracking.started = true;

  document.addEventListener(
    "click",
    (event) => {
      const element = clickableElement(event.target);
      if (!element) return;

      const pagePath = window.location.pathname;
      const href = linkPath(element);
      const label = shortLabel(element, href);

      trackEvent("click", {
        page_path: pagePath,
        click_element: element.tagName.toLowerCase(),
        click_text: label,
        link_url: href,
        feature: featureFromPath(href || pagePath),
      });
    },
    true
  );
};
