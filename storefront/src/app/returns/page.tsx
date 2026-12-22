export default function ReturnsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-5 text-sm text-brand-text leading-relaxed">
      <h1 className="font-display text-4xl font-bold uppercase text-brand-ink">Return & Refund Policy</h1>
      <p className="text-xs text-brand-muted">Last updated: December 2026</p>
      <p>
        We stand behind every jar, pouch, and gift box we ship from Coorg. If an item arrives damaged,
        leaking, expired, or incorrect, please email <strong>hello@coorgtodoor.in</strong> within
        48 hours of delivery with your Order ID and a photo.
      </p>
      <h2 className="text-lg font-bold text-brand-ink pt-2">Refund Timeline</h2>
      <p>
        Approved refunds for prepaid orders are initiated immediately back to the original payment
        source (UPI/Card/Net Banking via Razorpay) and typically reflect within 5–7 business days.
      </p>
      <h2 className="text-lg font-bold text-brand-ink pt-2">Non-Returnable Items</h2>
      <p>
        For food-safety reasons, opened consumable food products cannot be returned unless there is a
        verified quality defect.
      </p>
    </div>
  );
}
