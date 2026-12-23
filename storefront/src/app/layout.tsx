import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { fetchBackend } from "@/lib/backend";

export const dynamic = "force-dynamic";

type SiteConfig = {
  settings: Record<string, string>;
  categories: Array<{ id: string; name: string; slug: string; imageUrl: string | null }>;
};

async function getSiteConfig(): Promise<SiteConfig> {
  return fetchBackend<SiteConfig>("/api/storefront/config", {
    settings: {},
    categories: [],
  });
}

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteConfig();
  const title = settings.seo_title || "Coorg To Door — Wild Products, Delivered";
  const description =
    settings.seo_description ||
    "Shop handpicked wild coffee, forest honey, spices, herbs and natural products directly from the forests of Coorg, delivered to your door.";
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.coorgtodoor.com";

  return {
    title,
    description,
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: "./",
    },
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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Oswald:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-white text-brand-ink min-h-screen flex flex-col">
        <StoreProvider>
          <Header
            announcementText={settings.announcement_text || ""}
            logoUrl={settings.logo_url || null}
          />
          <main className="flex-1">{children}</main>
          <Footer settings={settings} categories={categories} />
        </StoreProvider>
      </body>
    </html>
  );
}
