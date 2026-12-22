"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Truck } from "lucide-react";

export interface BannerItem {
  id: string;
  title: string;
  subtitle: string | null;
  eyebrow: string | null;
  badgeText: string | null;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string | null;
  placement: string;
  theme: string;
  sortOrder: number;
}

export function HeroCarousel({ banners }: { banners: BannerItem[] }) {
  const leftCard = banners.find((b) => b.placement === "HERO_LEFT");
  const rightCard = banners.find((b) => b.placement === "HERO_RIGHT");
  const centerSlides = banners.filter((b) => b.placement === "HERO_CENTER");
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (activeSlide >= centerSlides.length) {
      setActiveSlide(0);
    }
  }, [activeSlide, centerSlides.length]);

  useEffect(() => {
    if (centerSlides.length <= 1) return;
    const t = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % centerSlides.length);
    }, 5500);
    return () => clearInterval(t);
  }, [centerSlides.length]);

  if (!leftCard && !rightCard && centerSlides.length === 0) {
    return null;
  }

  const current = centerSlides[activeSlide] || centerSlides[0];

  const prev = () =>
    setActiveSlide((i) => (i - 1 + centerSlides.length) % Math.max(1, centerSlides.length));
  const next = () => setActiveSlide((i) => (i + 1) % Math.max(1, centerSlides.length));

  // Responsive column spans based on how many slots are active in the database
  const activeCount = (leftCard ? 1 : 0) + (current ? 1 : 0) + (rightCard ? 1 : 0);
  const leftSpan = activeCount === 3 ? "lg:col-span-5" : activeCount === 2 ? "lg:col-span-7" : "lg:col-span-12";
  const centerSpan = activeCount === 3 ? "lg:col-span-4" : activeCount === 2 ? "lg:col-span-5" : "lg:col-span-12";
  const rightSpan = activeCount === 3 ? "lg:col-span-3" : activeCount === 2 ? "lg:col-span-5" : "lg:col-span-12";

  return (
    <section aria-label="Featured offers" className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-5 pb-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Card — DB Driven */}
        {leftCard && (
          <div className={`${leftSpan} relative rounded-2xl overflow-hidden min-h-[260px] sm:min-h-[300px] bg-[#191714] flex flex-col justify-between p-6 sm:p-8`}>
            {leftCard.imageUrl && (
              <img
                src={leftCard.imageUrl}
                alt={leftCard.title}
                className="absolute inset-0 w-full h-full object-cover opacity-45"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#151310]/95 via-[#191714]/75 to-transparent" />
            <div className="relative z-10 max-w-xs">
              {leftCard.eyebrow && (
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#dbad6d]">
                  {leftCard.eyebrow}
                </p>
              )}
              <h1 className="font-display text-3xl sm:text-[38px] font-bold text-white leading-[1.05] mt-2 uppercase">
                {leftCard.title}
              </h1>
              {leftCard.subtitle && (
                <p className="text-sm text-stone-300 mt-3 leading-relaxed">
                  {leftCard.subtitle}
                </p>
              )}
            </div>
            <div className="relative z-10 mt-6 flex items-center justify-between">
              <Link
                href={leftCard.ctaHref || "/products"}
                className="btn-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider"
              >
                {leftCard.ctaLabel || "SHOP NOW"} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              {centerSlides.length > 0 && (
                <div className="flex items-center gap-1.5">
                  {centerSlides.map((s, d) => (
                    <span
                      key={s.id}
                      className={`h-1.5 rounded-full transition-all ${
                        d === activeSlide ? "w-5 bg-[#dbad6d]" : "w-1.5 bg-white/40"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Center Card — DB Driven Rotating Carousel */}
        {current && (
          <div className={`${centerSpan} relative rounded-2xl overflow-hidden min-h-[260px] sm:min-h-[300px] bg-brand-cream border border-brand-line flex flex-col justify-between p-6`}>
            {current.imageUrl && (
              <img
                src={current.imageUrl}
                alt={current.title}
                className="absolute inset-0 w-full h-full object-cover opacity-35 transition-opacity duration-500"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#faf8f4]/95 via-[#faf8f4]/80 to-[#faf8f4]/55" />

            {centerSlides.length > 1 && (
              <>
                <button
                  onClick={prev}
                  aria-label="Previous offer"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 border border-brand-line flex items-center justify-center text-brand-ink hover:border-brand-gold transition shadow-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={next}
                  aria-label="Next offer"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 border border-brand-line flex items-center justify-center text-brand-ink hover:border-brand-gold transition shadow-sm"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            <div className="relative z-10 text-center px-6 pt-4">
              {current.eyebrow && (
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
                  {current.eyebrow}
                </p>
              )}
              <h2 className="font-display text-2xl sm:text-[28px] font-bold text-brand-ink leading-tight mt-1.5 uppercase">
                {current.title}
              </h2>
              {current.subtitle && (
                <p className="text-xs sm:text-sm text-brand-text mt-2 max-w-[260px] mx-auto">
                  {current.subtitle}
                </p>
              )}
            </div>

            <div className="relative z-10 mt-5 flex flex-col items-center gap-4">
              <Link
                href={current.ctaHref || "/products"}
                className="btn-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider"
              >
                {current.ctaLabel || "SHOP NOW"} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              {centerSlides.length > 1 && (
                <div className="flex items-center gap-1.5">
                  {centerSlides.map((s, idx) => (
                    <button
                      key={s.id}
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Show slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeSlide ? "w-5 bg-brand-gold" : "w-2 bg-brand-coffee/25"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Right Card — DB Driven Offer Card */}
        {rightCard && (
          <div className={`${rightSpan} relative rounded-2xl overflow-hidden min-h-[220px] sm:min-h-[300px] bg-[#151310] flex flex-col justify-between p-6 text-white`}>
            {rightCard.imageUrl && (
              <img
                src={rightCard.imageUrl}
                alt={rightCard.title}
                className="absolute inset-0 w-full h-full object-cover opacity-25"
              />
            )}
            <div className="absolute -right-8 -bottom-8 w-44 h-44 rounded-full bg-brand-gold/15 blur-2xl" />
            <div className="relative z-10">
              {rightCard.badgeText && (
                <span className="inline-block px-3 py-1 rounded-full bg-brand-gold/20 border border-brand-gold/40 text-[#dbad6d] text-[10px] font-bold uppercase tracking-[0.16em]">
                  {rightCard.badgeText}
                </span>
              )}
              <h2 className="font-display text-2xl sm:text-[28px] font-bold leading-tight mt-4 uppercase">
                {rightCard.eyebrow || "FREE DELIVERY"}
              </h2>
              <p className="text-sm font-semibold text-[#dbad6d] mt-1">
                {rightCard.title}
              </p>
              {rightCard.subtitle && (
                <p className="text-xs text-stone-400 mt-2">{rightCard.subtitle}</p>
              )}
            </div>
            <div className="relative z-10 mt-6 flex items-end justify-between">
              <Link
                href={rightCard.ctaHref || "/products"}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#dbad6d] hover:text-white transition"
              >
                {rightCard.ctaLabel || "SHOP NOW"} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Truck className="w-11 h-11 text-[#dbad6d]/80 stroke-[1.4]" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
