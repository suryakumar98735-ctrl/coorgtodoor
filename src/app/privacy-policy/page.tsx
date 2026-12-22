export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-5 text-sm text-brand-text leading-relaxed">
      <h1 className="font-display text-4xl font-bold uppercase text-brand-ink">Privacy Policy</h1>
      <p className="text-xs text-brand-muted">Last updated: December 2026</p>
      <p>
        At <strong>Coorg To Door</strong>, we respect your privacy. We collect only the information
        necessary to fulfill your orders, communicate delivery updates, and improve your shopping experience
        (name, email, phone number, and delivery address).
      </p>
      <h2 className="text-lg font-bold text-brand-ink pt-2">Payments & Security</h2>
      <p>
        Online payments are processed through Razorpay using encrypted HTTPS connections. We never store
        your full card details, CVV, or UPI PIN on our servers. Passwords are stored using secure salted bcrypt hashes.
      </p>
      <h2 className="text-lg font-bold text-brand-ink pt-2">Contact</h2>
      <p>For data deletion or privacy requests, email us at hello@coorgtodoor.in.</p>
    </div>
  );
}
