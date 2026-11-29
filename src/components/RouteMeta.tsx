import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_URL = "https://ayrathewoodenstudio.com";

/** Personal or private pages that search engines shouldn't list. */
const PRIVATE = /^\/(cart|checkout|order|track|admin)(\/|$)/;

/**
 * Every route is served the same index.html, so point the canonical URL and og:url at the
 * current page (without query strings) instead of always at the home page.
 */
const RouteMeta = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const url = `${SITE_URL}${pathname === "/" ? "/" : pathname.replace(/\/+$/, "")}`;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = url;
    document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.setAttribute("content", url);

    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (PRIVATE.test(pathname)) {
      if (!robots) {
        robots = document.createElement("meta");
        robots.name = "robots";
        document.head.appendChild(robots);
      }
      robots.content = "noindex, nofollow";
    } else {
      robots?.remove();
    }
  }, [pathname]);

  return null;
};

export default RouteMeta;
