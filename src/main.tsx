import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ADMIN_HOST, STORE_HOSTS } from "@/shop/config";
import "./index.css";

// The admin lives on admin.ayrathewoodenstudio.com: send the subdomain's other pages to the admin, and
// /admin on the main site to the subdomain. (Localhost and Netlify previews are left alone.)
const { hostname, pathname, search } = window.location;
if (hostname === ADMIN_HOST && !pathname.startsWith("/admin")) {
  window.location.replace("/admin");
} else if (STORE_HOSTS.includes(hostname) && pathname.startsWith("/admin")) {
  window.location.replace(`https://${ADMIN_HOST}${pathname}${search}`);
} else {
  createRoot(document.getElementById("root")!).render(<App />);
}
