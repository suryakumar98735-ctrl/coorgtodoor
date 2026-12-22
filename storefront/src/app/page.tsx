import { HomeClient } from "@/components/HomeClient";
import { fetchBackend } from "@/lib/backend";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await fetchBackend<{
    categories: any[];
    banners: any[];
    products: any[];
    testimonials: any[];
    settings: Record<string, string>;
  }>("/api/storefront/home", {
    categories: [],
    banners: [],
    products: [],
    testimonials: [],
    settings: {},
  });

  return (
    <HomeClient
      categories={data.categories}
      banners={data.banners}
      products={data.products}
      testimonials={data.testimonials}
      eyebrow={data.settings.hero_eyebrow || "FROM OUR FOREST TO YOUR HOME"}
    />
  );
}
