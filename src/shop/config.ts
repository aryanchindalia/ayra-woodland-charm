/**
 * Online payment switch. While false, checkout sends the order to AYRA on WhatsApp (items, sizes and
 * total filled in) and AYRA confirms delivery and payment there. Turn on once Razorpay is connected.
 */
export const ONLINE_PAYMENTS = false;

/** The admin lives on its own subdomain in production. */
export const ADMIN_HOST = "admin.ayrathewoodenstudio.com";
export const STORE_HOSTS = ["ayrathewoodenstudio.com", "www.ayrathewoodenstudio.com"];
