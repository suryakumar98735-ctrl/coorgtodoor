import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { fetchBackend } from "@/lib/backend";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchBackend<{ product: any } | null>(
    `/api/products/${encodeURIComponent(slug)}`,
    null
  );
  if (!data?.product) {
    return {
      title: "Product Not Found | Coorg To Door",
    };
  }
  const product = data.product;
  const title = `${product.name} | Coorg To Door`;
  const description =
    product.shortDesc ||
    (typeof product.description === "string"
      ? product.description.slice(0, 155)
      : `Buy ${product.name} online from Coorg To Door — authentic wild products from Kodagu.`);
  const imageUrl = product.images?.[0]?.url;

  return {
    title,
    description,
    alternates: {
      canonical: `/products/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/products/${slug}`,
      type: "website",
      images: imageUrl ? [{ url: imageUrl, alt: product.name }] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchBackend<{ product: any; related: any[] } | null>(
    `/api/products/${encodeURIComponent(slug)}`,
    null
  );

  if (!data?.product) notFound();
  const { product, related } = data;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDesc || product.description,
    sku: product.sku,
    image: (product.images || []).map((i: any) => i.url),
    brand: { "@type": "Brand", name: "Coorg To Door" },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.salePrice,
      availability:
        product.stockQty > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    aggregateRating:
      product.ratingCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: product.ratingAvg,
            reviewCount: product.ratingCount,
          }
        : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} related={related || []} />
    </>
  );
}
