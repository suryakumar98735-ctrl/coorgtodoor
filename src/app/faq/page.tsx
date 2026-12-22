export default function FaqPage() {
  const faqs = [
    {
      q: "Is your Wild Forest Honey really raw and unheated?",
      a: "Yes. Our honey is collected sustainably from Western Ghats forest canopies, gently strained to remove beeswax debris, and bottled raw without pasteurization or sugar syrups.",
    },
    {
      q: "How fast do you deliver across India?",
      a: "Orders to Bengaluru, Mysuru, and Coorg typically arrive within 1–2 business days. Most major Indian cities receive orders within 3–5 business days.",
    },
    {
      q: "Do you offer Free Shipping?",
      a: "Yes! All orders of ₹999 or more qualify for free doorstep delivery across India.",
    },
    {
      q: "Which payment methods are supported?",
      a: "We support Razorpay (UPI, GPay, PhonePe, Credit/Debit Cards, Net Banking) as well as Cash on Delivery (COD) for serviceable pincodes.",
    },
    {
      q: "Can I order custom gift hampers for weddings or corporate events?",
      a: "Absolutely. Visit our Contact Us page with your quantity and preferred items and we will prepare a custom quote and branding options.",
    },
    {
      q: "What if a jar arrives damaged?",
      a: "Send us a quick photo within 48 hours of delivery via hello@coorgtodoor.in and we will ship a free replacement or issue a full refund immediately.",
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark text-center">
        Help Center
      </p>
      <h1 className="font-display text-4xl font-bold uppercase text-brand-ink text-center mt-1 mb-8">
        Frequently Asked Questions
      </h1>
      <div className="space-y-4">
        {faqs.map((f) => (
          <div key={f.q} className="rounded-2xl border border-brand-line bg-brand-warm p-5">
            <h2 className="font-bold text-brand-ink">{f.q}</h2>
            <p className="text-sm text-brand-text mt-1.5 leading-relaxed">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
