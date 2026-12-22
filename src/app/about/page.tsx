import Link from "next/link";
import { Leaf, Mountain, Sprout, Truck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
          Our Story
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase text-brand-ink mt-2">
          From the Misty Forests of Coorg To Your Home
        </h1>
        <p className="text-sm sm:text-base text-brand-text mt-4 leading-relaxed">
          Coorg To Door was born in Kodagu with one simple promise: deliver genuinely pure, wild-harvested
          coffee, honey, spices, herbs, and superfoods directly from small family estates—without
          blending, chemicals, or warehouse middlemen.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { icon: Leaf, title: "100% Natural", desc: "Zero artificial colors, fillers, chicory, or preservatives." },
          { icon: Sprout, title: "Small-Batch Harvest", desc: "Packed fresh at peak seasonal potency directly in Coorg." },
          { icon: Mountain, title: "Western Ghats Origin", desc: "Grown naturally under diverse forest shade canopies." },
          { icon: Truck, title: "Fair Direct Trade", desc: "Better prices for growers, fresher food for your kitchen." },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-2xl border border-brand-line bg-brand-warm p-6">
              <Icon className="w-7 h-7 text-brand-gold mb-3" />
              <h2 className="font-bold text-brand-ink">{item.title}</h2>
              <p className="text-xs text-brand-muted mt-1.5 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl bg-brand-forest text-white p-8 sm:p-12 text-center">
        <h2 className="font-display text-3xl font-bold uppercase">Taste Real Kodagu Purity</h2>
        <p className="text-sm text-stone-200 mt-2 max-w-lg mx-auto">
          Explore our handpicked collection of coffee, wild forest honey, sun-dried pepper, green tea, and curated gift hampers.
        </p>
        <Link href="/products" className="btn-gold inline-block mt-6 px-7 py-3 rounded-xl text-sm font-bold">
          Shop Wild Products
        </Link>
      </div>
    </div>
  );
}
