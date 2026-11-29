import { Link, NavLink, useParams } from "react-router-dom";

/*
 * Store policies (shipping, returns, terms, privacy). Razorpay also asks for these pages before it
 * approves a live account. Update the payment wording here once online payments are switched on.
 */

type Policy = { slug: string; short: string; title: string; intro: string; sections: { heading: string; body: string[] }[] };

const BUSINESS = "AYRA – The Wooden Studio";

const POLICIES: Policy[] = [
  {
    slug: "shipping",
    short: "Shipping",
    title: "Shipping policy",
    intro: `How and when ${BUSINESS} delivers your order.`,
    sections: [
      {
        heading: "Where we deliver",
        body: ["We deliver to most PIN codes across India through trusted courier partners. We don't ship outside India yet; for export orders, message us on WhatsApp."],
      },
      {
        heading: "Dispatch and delivery times",
        body: [
          "In-stock items are packed and dispatched within 2–4 working days of your order being confirmed.",
          "Made-to-order and personalised pieces take 10–15 working days to craft before dispatch.",
          "Once dispatched, delivery usually takes 3–7 working days depending on your location.",
        ],
      },
      {
        heading: "Shipping charges",
        body: ["Any delivery charges are confirmed with you before you pay."],
      },
      {
        heading: "Tracking",
        body: ["When your order ships, we send you the courier name and tracking number on WhatsApp."],
      },
      {
        heading: "Bulk and corporate orders",
        body: ["Timelines for bulk and corporate gifting orders are agreed with you before the order is confirmed."],
      },
    ],
  },
  {
    slug: "refund",
    short: "Returns & refunds",
    title: "Returns, refunds and cancellations",
    intro: "Every piece is handmade and checked before it leaves our studio. If something isn't right, we'll make it right.",
    sections: [
      {
        heading: "Damaged or wrong items",
        body: [
          "If your order arrives damaged, defective or isn't what you ordered, tell us within 48 hours of delivery with photos of the item and the packaging.",
          "We'll send a replacement or give you a full refund, at your choice, at no extra cost.",
        ],
      },
      {
        heading: "Returns",
        body: [
          "Because every piece is handmade, we don't accept returns of items that arrive in good condition. Only damaged, defective or wrong items can be returned, as described above.",
          "Natural variations in wood grain and colour are part of handmade work and aren't defects.",
        ],
      },
      {
        heading: "Cancellations",
        body: ["You can cancel an order before it is dispatched for a full refund. Message us on WhatsApp or email with your order details. Once an order has shipped it can't be cancelled."],
      },
      {
        heading: "Refunds",
        body: ["Approved refunds go back to your original payment method within 5–7 working days. Your bank may take a few more days to show it."],
      },
    ],
  },
  {
    slug: "terms",
    short: "Terms",
    title: "Terms and conditions",
    intro: `These terms apply when you browse or buy from ${BUSINESS}'s website.`,
    sections: [
      {
        heading: "About us",
        body: [`This website is run by ${BUSINESS}, with its head office at Ganpati Plaza, near Ghantaghar, Sardarshahr 331403, Rajasthan.`],
      },
      {
        heading: "Products and prices",
        body: [
          "All prices are in Indian rupees and include GST. We may change prices at any time, but you pay the price confirmed when you place your order.",
          "Our products are handmade, so size, colour and grain may vary slightly from the photos.",
        ],
      },
      {
        heading: "Orders and payment",
        body: [
          "Your order is confirmed once we have agreed the details with you and received your payment. We never ask for your card details on WhatsApp.",
          "We may cancel an order and refund it in full if an item is unavailable, a price was shown in error, or we suspect fraud.",
        ],
      },
      {
        heading: "Delivery, returns and refunds",
        body: ["Delivery, returns and refunds are covered by our shipping and refund policies, which form part of these terms."],
      },
      {
        heading: "Intellectual property",
        body: ["The AYRA name, logo, product designs and photos on this site belong to us and can't be used without our written permission."],
      },
      {
        heading: "Governing law",
        body: ["These terms are governed by the laws of India. Any dispute is subject to the courts of Rajasthan."],
      },
    ],
  },
  {
    slug: "privacy",
    short: "Privacy",
    title: "Privacy policy",
    intro: "What we collect when you shop with us, and how we use it.",
    sections: [
      {
        heading: "What we collect",
        body: ["The details you share with us to place an order: your name, phone number, email, delivery address, and company name and GSTIN if you ask for a GST invoice. We don't store card or bank details."],
      },
      {
        heading: "How we use it",
        body: ["To process and deliver your order, send order updates by WhatsApp, SMS or email, issue invoices, and answer your questions. We don't sell your data."],
      },
      {
        heading: "Who we share it with",
        body: ["Only the partners who help us fulfil your order: payment providers, courier partners, and our website hosting, database and email providers. Each gets only what it needs."],
      },
      {
        heading: "How long we keep it",
        body: ["We keep order records for as long as tax law requires, and other data only as long as we need it for the purposes above."],
      },
      {
        heading: "Your choices",
        body: ["You can ask us to see, correct or delete your personal data, or stop marketing messages, by emailing ayrathewoodenstudio@gmail.com."],
      },
    ],
  },
];

const PolicyPage = () => {
  const { slug } = useParams();
  const policy = POLICIES.find((p) => p.slug === slug);

  if (!policy) {
    return (
      <div className="container mx-auto px-4 pb-24 pt-32 text-center">
        <h1 className="font-heading text-3xl font-bold">Page not found</h1>
        <Link to="/policies/shipping" className="mt-6 inline-block underline">
          See our policies
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-24 pt-24 md:pt-28">
      <div className="container mx-auto grid max-w-5xl gap-10 px-4 md:grid-cols-[200px_1fr]">
        <nav aria-label="Policies" className="md:sticky md:top-28 md:self-start">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Policies</p>
          <ul className="flex flex-wrap gap-2 md:grid md:gap-1">
            {POLICIES.map((p) => (
              <li key={p.slug}>
                <NavLink
                  to={`/policies/${p.slug}`}
                  className={({ isActive }) =>
                    `block rounded-md px-3 py-2 text-sm ${isActive ? "bg-card font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}`
                  }
                >
                  {p.short}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <article className="max-w-2xl">
          <h1 className="font-heading text-3xl font-bold md:text-5xl">{policy.title}</h1>
          <p className="mt-4 text-lg text-muted-foreground">{policy.intro}</p>
          {policy.sections.map((section) => (
            <section key={section.heading} className="mt-10">
              <h2 className="font-heading text-xl font-semibold">{section.heading}</h2>
              {section.body.map((para, i) => (
                <p key={i} className="mt-3 leading-relaxed text-muted-foreground">
                  {para}
                </p>
              ))}
            </section>
          ))}
          <p className="mt-12 border-t border-border pt-6 text-sm text-muted-foreground">
            Questions? Email <a href="mailto:ayrathewoodenstudio@gmail.com" className="underline">ayrathewoodenstudio@gmail.com</a> or WhatsApp{" "}
            +91 63778 53655.
          </p>
        </article>
      </div>
    </div>
  );
};

export default PolicyPage;
