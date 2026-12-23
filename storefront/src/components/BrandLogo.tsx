import Link from "next/link";

interface BrandLogoProps {
  dark?: boolean;
  compact?: boolean;
  logoUrl?: string | null;
}

export function BrandLogo({ dark = false, compact = false, logoUrl }: BrandLogoProps) {
  if (logoUrl && logoUrl.trim()) {
    return (
      <Link href="/" className="inline-flex items-center shrink-0 select-none">
        <img
          src={logoUrl}
          alt="Coorg To Door"
          className={`${compact ? "h-8" : "h-11"} w-auto max-w-[180px] object-contain ${
            dark ? "brightness-110" : ""
          }`}
        />
      </Link>
    );
  }

  return (
    <Link href="/" className="inline-flex flex-col items-start leading-none group select-none shrink-0">
      <div className="relative flex items-start">
        <span
          className={`font-display font-bold tracking-tight uppercase ${
            compact ? "text-xl" : "text-[26px]"
          } ${dark ? "text-white" : "text-brand-coffee"}`}
          style={{ lineHeight: 0.92 }}
        >
          COORG
        </span>
        <span
          aria-hidden="true"
          className="font-serif text-brand-gold ml-0.5 -mt-1 inline-block transition-transform duration-300 group-hover:rotate-[-35deg]"
          style={{ transform: "rotate(-50deg)", fontSize: compact ? "14px" : "18px" }}
        >
          ❧
        </span>
      </div>
      <span
        className={`font-display font-semibold tracking-[0.04em] uppercase ${
          compact ? "text-[11px]" : "text-[13px]"
        } ${dark ? "text-brand-gold-light" : "text-brand-coffee"}`}
        style={{ lineHeight: 1.05 }}
      >
        TO DOOR
      </span>
      <span
        className={`text-[9px] font-semibold tracking-[0.18em] uppercase mt-0.5 ${
          dark ? "text-stone-400" : "text-[#96816b]"
        }`}
      >
        WILD PRODUCTS
      </span>
    </Link>
  );
}
