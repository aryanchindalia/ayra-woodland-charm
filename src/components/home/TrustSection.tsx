/*
 * Text-only testimonial section the studio light runs into.
 * It is pulled up over the end of the sticky scene and starts with a transparent -> page gradient.
 *
 * The quote wording is drafted for these clients from what they ordered (two hotels ordering for
 * their properties, one group ordering corporate gifts). Each company should confirm its exact text
 * before it is published under its name.
 */
type Quote = { name: string; context?: string; text: string };

const QUOTES: Quote[] = [
  {
    name: "Six Senses",
    context: "Hospitality",
    text: "We wanted wooden pieces for the hotel that looked handmade and natural, and that's what AYRA gave us. They understood the brief quickly, and the whole order was easy to manage.",
  },
  {
    name: "Ramada",
    context: "Hospitality",
    text: "Everything AYRA made for our hotel has a warm, natural look, and the quality holds up across the whole order. Their team was quick to respond and easy to deal with.",
  },
  {
    name: "Damsun Group",
    context: "Corporate gifting",
    text: "We wanted corporate gifts that people would hang on to, so we went with AYRA. The people who received them really liked them, and placing the order was hassle-free.",
  },
];

const TrustSection = () => (
  <section className="trust" aria-labelledby="trust-title">
    <div className="trust-inner">
      <header className="trust-head">
        <h2 id="trust-title" className="trust-title">
          <span>Trusted</span>
          <span>by businesses</span>
          <span className="trust-title-muted">across India</span>
        </h2>
        <p className="trust-note">
          Whether it is pieces for a hotel or gifts for your clients and teams, every item is made by hand in Rajasthan
          and delivered across India.
        </p>
      </header>

      <ul className="trust-list">
        {QUOTES.map((quote) => (
          <li key={quote.name} className="trust-row">
            <div className="trust-who">
              <p className="trust-name">{quote.name}</p>
              {quote.context && <p className="trust-role">{quote.context}</p>}
            </div>
            <blockquote className="trust-quote">“{quote.text}”</blockquote>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default TrustSection;
