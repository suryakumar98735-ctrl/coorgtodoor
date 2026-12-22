import type { Metadata } from "next";
import { DM_Sans, Oswald } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-oswald",
  display: "swap",
});

async function getSiteConfig() {
  try {
    const [settingsRows, categories] = await Promise.all([
      prisma.siteSetting.findMany(),
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true, slug: true, imageUrl: true },
      }),
    ]);
    const settings: Record<string, string> = {};
    for (const r of settingsRows) settings[r.key] = r.value;
    return { settings, categories };
  } catch {
    return { settings: {}, categories: [] };
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteConfig();
  const title = settings.seo_title || "Coorg To Door — Wild Products, Delivered";
  const description =
    settings.seo_description ||
    "Shop handpicked wild coffee, forest honey, spices, herbs and natural products directly from the forests of Coorg, delivered to your door.";
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://coorg-to-door.vercel.app";

  return {
    title,
    description,
    metadataBase: new URL(baseUrl),
    openGraph: {
      title,
      description,
      url: baseUrl,
      siteName: settings.store_name || "COORG TO DOOR",
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { settings, categories } = await getSiteConfig();

  return (
    <html lang="en" className={`${dmSans.variable} ${oswald.variable}`}>
      <body className="font-sans antialiased bg-white text-brand-ink min-h-screen flex flex-col">
        <StoreProvider>
          <Header
            announcementText={settings.announcement_text || ""}
          />
          <main className="flex-1">{children}</main>
          <Footer settings={settings} categories={categories} />
        </StoreProvider>
      </body>
    </html>
  );
}
