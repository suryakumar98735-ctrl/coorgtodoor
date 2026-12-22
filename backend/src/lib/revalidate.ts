import { revalidatePath } from "next/cache";

/**
 * Revalidates customer-facing storefront routes after any admin mutation.
 * Called only on successful DB writes (categories, products, banners, settings, delivery).
 */
export function revalidateStorefront(options?: {
  productSlug?: string | null;
  categorySlug?: string | null;
}) {
  try {
    // Revalidate root layout (announcement bar, header, footer, metadata)
    revalidatePath("/", "layout");
    // Revalidate key storefront routes
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/search");
    revalidatePath("/cart");
    revalidatePath("/checkout");
    revalidatePath("/sitemap.xml");

    if (options?.categorySlug) {
      revalidatePath(`/category/${options.categorySlug}`);
    }
    if (options?.productSlug) {
      revalidatePath(`/products/${options.productSlug}`);
    }
  } catch {
    // Ignore outside Next.js request lifecycle (e.g. CLI scripts)
  }
}
