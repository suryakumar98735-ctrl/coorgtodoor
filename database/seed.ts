import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Coorg To Door database...");

  // 1. Admin & Demo Customer Users
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@coorgtodoor.in";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@Coorg2026";
  const adminHash = await bcrypt.hash(adminPassword, 12);
  const customerHash = await bcrypt.hash("Customer@2026", 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Coorg Admin",
      email: adminEmail,
      phone: "9876543210",
      passwordHash: adminHash,
      role: "SUPER_ADMIN",
      emailVerifiedAt: new Date(),
    },
  });

  const demoCustomer = await prisma.user.upsert({
    where: { email: "customer@coorgtodoor.in" },
    update: {},
    create: {
      name: "Aarav Shetty",
      email: "customer@coorgtodoor.in",
      phone: "9845012345",
      passwordHash: customerHash,
      role: "CUSTOMER",
      emailVerifiedAt: new Date(),
    },
  });

  // 2. Categories (10 editable categories matching the live website)
  const categoriesData = [
    {
      name: "Coffee",
      slug: "coffee",
      description: "Shade-grown Arabica & Robusta coffee beans and filter blends from high-altitude Coorg estates.",
      imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80",
      sortOrder: 1,
    },
    {
      name: "Spices",
      slug: "spices",
      description: "Sun-dried black pepper, green cardamom, cloves, and wild spices harvested directly from Kodagu farms.",
      imageUrl: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80",
      sortOrder: 2,
    },
    {
      name: "Honey",
      slug: "honey",
      description: "Raw, unfiltered multifloral and forest honey collected sustainably from the Western Ghats.",
      imageUrl: "https://images.unsplash.com/photo-1587049633312-d628ae50a8ae?auto=format&fit=crop&w=400&q=80",
      sortOrder: 3,
    },
    {
      name: "Nuts",
      slug: "nuts",
      description: "Farm-fresh crunchy almonds, cashews, and premium roasted nut blends.",
      imageUrl: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=400&q=80",
      sortOrder: 4,
    },
    {
      name: "Tea",
      slug: "tea",
      description: "Aromatic green tea, Nilgiri-Coorg orthodox blends, and soothing spiced chais.",
      imageUrl: "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=400&q=80",
      sortOrder: 5,
    },
    {
      name: "Dry Fruits",
      slug: "dry-fruits",
      description: "Naturally sun-dried figs, dates, raisins, and orchard dry fruit mixes.",
      imageUrl: "https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?auto=format&fit=crop&w=400&q=80",
      sortOrder: 6,
    },
    {
      name: "Herbs",
      slug: "herbs",
      description: "Wild forest botanicals, tulsi, lemongrass, and calming herbal infusions.",
      imageUrl: "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=400&q=80",
      sortOrder: 7,
    },
    {
      name: "Essential Oils",
      slug: "essential-oils",
      description: "Steam-distilled pure essential oils from pepper, eucalyptus, and forest herbs.",
      imageUrl: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80",
      sortOrder: 8,
    },
    {
      name: "Gift Packs",
      slug: "gift-packs",
      description: "Thoughtfully curated Coorg harvest hampers ideal for festivals and corporate gifting.",
      imageUrl: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=400&q=80",
      sortOrder: 9,
    },
    {
      name: "Superfoods",
      slug: "superfoods",
      description: "Nutrient-dense Kodagu superfoods including wild turmeric, raw cacao nibs, and ragi malt.",
      imageUrl: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=400&q=80",
      sortOrder: 10,
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, imageUrl: cat.imageUrl, sortOrder: cat.sortOrder },
      create: cat,
    });
    categoryMap.set(cat.slug, saved.id);
  }

  // 3. Products (All 10 reference products with FIXED images + 4 more incl. Superfoods)
  const productsData = [
    {
      name: "Coorg Wild Coffee Beans",
      slug: "coorg-wild-coffee-beans",
      shortDesc: "Single-estate shade-grown medium-dark roast Arabica & Robusta blend.",
      description: "Slow-roasted in small batches from high-elevation estates in Madikeri, Coorg. Our Wild Coffee Beans deliver rich chocolate notes, balanced acidity, and a bold lingering aroma perfect for French press, pour-over, or traditional South Indian filter coffee.",
      categorySlug: "coffee",
      regularPrice: 499,
      salePrice: 449,
      sku: "CTD-COF-001",
      weight: "250g",
      stockQty: 68,
      ingredients: "100% Shade-grown Coorg Arabica & Peaberry Robusta Coffee Beans.",
      benefits: "Rich in natural antioxidants, boosts focus and alertness, zero chicory or additives.",
      storageInstructions: "Store in an airtight container away from moisture and direct sunlight.",
      isFeatured: true,
      isInDemand: true,
      isBestSeller: true,
      isNewArrival: false,
      ratingAvg: 4.6,
      ratingCount: 128,
      salesCount: 410,
      images: [
        "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "250g Whole Beans", sku: "CTD-COF-001-250", weight: "250g", regularPrice: 499, salePrice: 449, stockQty: 40, isDefault: true },
        { label: "500g Whole Beans", sku: "CTD-COF-001-500", weight: "500g", regularPrice: 949, salePrice: 829, stockQty: 28, isDefault: false },
      ],
    },
    {
      name: "Wild Forest Honey",
      slug: "wild-forest-honey",
      shortDesc: "Raw, unprocessed multifloral honey harvested from Western Ghats canopies.",
      description: "Collected sustainably by traditional honey gatherers in the deep forests of Kodagu. Our Wild Forest Honey is never heated, pasteurized, or blended—retaining all natural enzymes, pollen, and rich floral depth.",
      categorySlug: "honey",
      regularPrice: 699,
      salePrice: 595,
      sku: "CTD-HON-001",
      weight: "500g",
      stockQty: 54,
      ingredients: "100% Pure Raw Wild Forest Honey.",
      benefits: "Supports immunity, soothes throat irritation, natural energy booster.",
      storageInstructions: "Keep tightly sealed at room temperature. Natural crystallization is a sign of purity.",
      isFeatured: true,
      isInDemand: true,
      isBestSeller: true,
      isNewArrival: false,
      ratingAvg: 4.8,
      ratingCount: 156,
      salesCount: 530,
      images: [
        "https://images.unsplash.com/photo-1587049633312-d628ae50a8ae?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "250g Glass Jar", sku: "CTD-HON-001-250", weight: "250g", regularPrice: 380, salePrice: 329, stockQty: 24, isDefault: false },
        { label: "500g Glass Jar", sku: "CTD-HON-001-500", weight: "500g", regularPrice: 699, salePrice: 595, stockQty: 30, isDefault: true },
      ],
    },
    {
      name: "Coorg Black Pepper",
      slug: "coorg-black-pepper",
      shortDesc: "Sun-dried bold Tellicherry-grade peppercorns with high piperine.",
      description: "Grown naturally climbing shade trees inside Coorg coffee estates, these bold black peppercorns are hand-harvested at peak maturity and sun-dried to lock in intense aroma, warmth, and pungency.",
      categorySlug: "spices",
      regularPrice: 300,
      salePrice: 264,
      sku: "CTD-SPI-001",
      weight: "200g",
      stockQty: 92,
      ingredients: "100% Whole Coorg Black Peppercorns.",
      benefits: "Aids digestion, rich in piperine antioxidants, enhances nutrient absorption.",
      storageInstructions: "Store in a cool, dry glass jar away from heat.",
      isFeatured: true,
      isInDemand: true,
      isBestSeller: true,
      isNewArrival: false,
      ratingAvg: 4.7,
      ratingCount: 90,
      salesCount: 340,
      images: [
        "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "200g Pouch", sku: "CTD-SPI-001-200", weight: "200g", regularPrice: 300, salePrice: 264, stockQty: 60, isDefault: true },
        { label: "500g Family Pack", sku: "CTD-SPI-001-500", weight: "500g", regularPrice: 699, salePrice: 599, stockQty: 32, isDefault: false },
      ],
    },
    {
      name: "Premium Mixed Nuts",
      slug: "premium-mixed-nuts",
      shortDesc: "Crunchy blend of almonds, cashews, walnuts, and pistachios.",
      description: "Carefully selected whole nuts packed fresh in small batches without excess oil or artificial flavoring. A wholesome everyday snack bursting with protein, healthy fats, and natural crunch.",
      categorySlug: "nuts",
      regularPrice: 600,
      salePrice: 551,
      sku: "CTD-NUT-001",
      weight: "250g",
      stockQty: 45,
      ingredients: "Almonds, Whole Cashews, Kashmiri Walnuts, Roasted Pistachios.",
      benefits: "Heart-healthy omega fats, natural plant protein, sustained energy.",
      storageInstructions: "Seal tightly after opening to preserve crunch.",
      isFeatured: false,
      isInDemand: true,
      isBestSeller: false,
      isNewArrival: false,
      ratingAvg: 4.5,
      ratingCount: 112,
      salesCount: 280,
      images: [
        "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "250g Pack", sku: "CTD-NUT-001-250", weight: "250g", regularPrice: 600, salePrice: 551, stockQty: 30, isDefault: true },
        { label: "500g Pack", sku: "CTD-NUT-001-500", weight: "500g", regularPrice: 1149, salePrice: 1029, stockQty: 15, isDefault: false },
      ],
    },
    {
      name: "Coorg Spice Box",
      slug: "coorg-spice-box",
      shortDesc: "Complete estate spice kit with black pepper, cardamom, cloves & cinnamon.",
      description: "Bring the unmistakable aroma of a Kodagu kitchen home. This curated box combines five freshly harvested whole spices—black pepper, green cardamom, wild cinnamon, cloves, and nutmeg—sourced directly from family estates.",
      categorySlug: "spices",
      regularPrice: 999,
      salePrice: 899,
      sku: "CTD-SPI-002",
      weight: "500g",
      stockQty: 18,
      ingredients: "Black Pepper (150g), Green Cardamom (100g), Cloves (75g), Cinnamon Bark (100g), Nutmeg (75g).",
      benefits: "Single-origin whole spices free from artificial color or starch fillers.",
      storageInstructions: "Store each pouch sealed in a cool dry spice cabinet.",
      isFeatured: true,
      isInDemand: true,
      isBestSeller: true,
      isNewArrival: false,
      ratingAvg: 4.8,
      ratingCount: 75,
      salesCount: 215,
      images: [
        "https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "500g Assorted Box", sku: "CTD-SPI-002-500", weight: "500g", regularPrice: 999, salePrice: 899, stockQty: 18, isDefault: true },
      ],
    },
    {
      name: "Coorg Green Tea",
      slug: "coorg-green-tea",
      shortDesc: "High-grown whole-leaf green tea with bright floral finish.",
      description: "Delicately steamed and rolled whole tea leaves plucked from misty hill gardens near Coorg. Crisp, smooth, and naturally low in bitterness—ideal for refreshing hot or iced brews.",
      categorySlug: "tea",
      regularPrice: 299,
      salePrice: 284,
      sku: "CTD-TEA-001",
      weight: "100g",
      stockQty: 60,
      ingredients: "100% Whole-Leaf Green Tea.",
      benefits: "Loaded with catechins and EGCG antioxidants, gentle metabolism support.",
      storageInstructions: "Keep in a dry, airtight tin away from strong kitchen odors.",
      isFeatured: false,
      isInDemand: true,
      isBestSeller: false,
      isNewArrival: true,
      ratingAvg: 4.4,
      ratingCount: 64,
      salesCount: 190,
      images: [
        "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "100g Loose Leaf", sku: "CTD-TEA-001-100", weight: "100g", regularPrice: 299, salePrice: 284, stockQty: 60, isDefault: true },
      ],
    },
    {
      name: "Wild Forest Herbal Tea",
      slug: "wild-forest-herbal-tea",
      shortDesc: "Caffeine-free calming infusion of tulsi, lemongrass, ginger & pepper.",
      description: "A traditional Kodagu evening brew handcrafted from wild-harvested tulsi leaves, aromatic lemongrass, crushed dry ginger, and a whisper of black pepper.",
      categorySlug: "herbs",
      regularPrice: 399,
      salePrice: 329,
      sku: "CTD-HRB-001",
      weight: "100g",
      stockQty: 34,
      ingredients: "Wild Tulsi, Lemongrass, Dry Ginger, Black Pepper, Cinnamon.",
      benefits: "Naturally caffeine-free, supports relaxation and seasonal immunity.",
      storageInstructions: "Store sealed in a dry container.",
      isFeatured: false,
      isInDemand: true,
      isBestSeller: false,
      isNewArrival: true,
      ratingAvg: 4.6,
      ratingCount: 48,
      salesCount: 145,
      images: [
        "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "100g Tin", sku: "CTD-HRB-001-100", weight: "100g", regularPrice: 399, salePrice: 329, stockQty: 34, isDefault: true },
      ],
    },
    {
      name: "Coorg Orchard Dry Fruits",
      slug: "coorg-orchard-dry-fruits",
      shortDesc: "Sun-dried figs, golden raisins, dates, and apricots.",
      description: "A naturally sweet assortment of orchard-grown dry fruits with zero added sugar or sulfur preservatives. Perfect for breakfast bowls, gifting, or healthy snacking.",
      categorySlug: "dry-fruits",
      regularPrice: 549,
      salePrice: 499,
      sku: "CTD-DRY-001",
      weight: "250g",
      stockQty: 42,
      ingredients: "Sun-Dried Figs, Black & Golden Raisins, Seedless Dates, Apricots.",
      benefits: "High in dietary fiber, iron, and natural minerals.",
      storageInstructions: "Store in an airtight container in a cool spot.",
      isFeatured: false,
      isInDemand: true,
      isBestSeller: false,
      isNewArrival: false,
      ratingAvg: 4.7,
      ratingCount: 82,
      salesCount: 205,
      images: [
        "https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "250g Pack", sku: "CTD-DRY-001-250", weight: "250g", regularPrice: 549, salePrice: 499, stockQty: 42, isDefault: true },
      ],
    },
    {
      name: "Wild Pepper Essential Oil",
      slug: "wild-pepper-essential-oil",
      shortDesc: "Pure steam-distilled black peppercorn essential oil in amber dropper.",
      description: "Extracted in small batches via gentle steam distillation from fresh Coorg peppercorns. Warming, spicy, and invigorating—ideal for aromatherapy diffusers and diluted massage blends.",
      categorySlug: "essential-oils",
      regularPrice: 450,
      salePrice: 399,
      sku: "CTD-OIL-001",
      weight: "30ml",
      stockQty: 8,
      lowStockThreshold: 10,
      ingredients: "100% Pure Steam-Distilled Piper Nigrum (Black Pepper) Oil.",
      benefits: "Warming aromatherapy, eases tired muscles when diluted with carrier oil.",
      storageInstructions: "Store upright in a cool dark place. External use only.",
      isFeatured: false,
      isInDemand: true,
      isBestSeller: false,
      isNewArrival: true,
      ratingAvg: 4.5,
      ratingCount: 39,
      salesCount: 120,
      images: [
        "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "30ml Amber Bottle", sku: "CTD-OIL-001-30", weight: "30ml", regularPrice: 450, salePrice: 399, stockQty: 8, isDefault: true },
      ],
    },
    {
      name: "Coorg Harvest Gift Box",
      slug: "coorg-harvest-gift-box",
      shortDesc: "Luxury hamper with Wild Coffee, Forest Honey, Black Pepper & Green Tea.",
      description: "Beautifully packed in eco-friendly kraft & gold-embossed rigid boxes, our signature Harvest Gift Box brings the finest wild flavors of Coorg together for birthdays, weddings, and festive gifting.",
      categorySlug: "gift-packs",
      regularPrice: 1499,
      salePrice: 1299,
      sku: "CTD-GFT-001",
      weight: "1 pack",
      stockQty: 22,
      ingredients: "Wild Coffee (200g), Forest Honey (250g), Black Pepper (100g), Green Tea (50g).",
      benefits: "Ready-to-gift sustainable packaging with tasting notes card.",
      storageInstructions: "Store in a cool, dry place.",
      isFeatured: true,
      isInDemand: true,
      isBestSeller: true,
      isNewArrival: false,
      ratingAvg: 4.9,
      ratingCount: 57,
      salesCount: 175,
      images: [
        "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "Classic Hamper (4 Items)", sku: "CTD-GFT-001-STD", weight: "1 pack", regularPrice: 1499, salePrice: 1299, stockQty: 22, isDefault: true },
      ],
    },
    {
      name: "Wild Lakadong-Grade Coorg Turmeric",
      slug: "wild-coorg-turmeric-powder",
      shortDesc: "High-curcumin heirloom turmeric stone-ground in small batches.",
      description: "Sun-cured heirloom turmeric rhizomes harvested from chemical-free forest plots in Kodagu. Deep golden-orange hue, earthy aroma, and naturally high curcumin potency for golden milk and daily cooking.",
      categorySlug: "superfoods",
      regularPrice: 349,
      salePrice: 289,
      sku: "CTD-SUP-001",
      weight: "250g",
      stockQty: 50,
      ingredients: "100% Pure Stone-Ground Coorg Turmeric.",
      benefits: "Natural anti-inflammatory, rich in curcumin antioxidants.",
      storageInstructions: "Keep tightly sealed away from moisture.",
      isFeatured: true,
      isInDemand: false,
      isBestSeller: false,
      isNewArrival: true,
      ratingAvg: 4.8,
      ratingCount: 44,
      salesCount: 132,
      images: [
        "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "250g Glass Jar", sku: "CTD-SUP-001-250", weight: "250g", regularPrice: 349, salePrice: 289, stockQty: 50, isDefault: true },
      ],
    },
    {
      name: "Raw Coorg Cacao Nibs",
      slug: "raw-coorg-cacao-nibs",
      shortDesc: "Unroasted crunchy cacao beans intercropped with coffee & pepper.",
      description: "Grown beneath Coorg's shaded forest canopy, these lightly fermented cacao nibs offer pure dark chocolate crunch with zero refined sugar—ideal for smoothies, oatmeal, and baking.",
      categorySlug: "superfoods",
      regularPrice: 449,
      salePrice: 395,
      sku: "CTD-SUP-002",
      weight: "200g",
      stockQty: 29,
      ingredients: "100% Pure Coorg Cacao Nibs.",
      benefits: "Rich in magnesium, iron, and natural mood-lifting flavonoids.",
      storageInstructions: "Store cool and dry below 24°C.",
      isFeatured: false,
      isInDemand: false,
      isBestSeller: false,
      isNewArrival: true,
      ratingAvg: 4.7,
      ratingCount: 31,
      salesCount: 95,
      images: [
        "https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "200g Resealable Pouch", sku: "CTD-SUP-002-200", weight: "200g", regularPrice: 449, salePrice: 395, stockQty: 29, isDefault: true },
      ],
    },
    {
      name: "Coorg Green Cardamom",
      slug: "coorg-green-cardamom",
      shortDesc: "Bold 8mm aromatic green cardamom pods freshly cured.",
      description: "Known as the Queen of Spices, our Coorg Green Cardamom is hand-graded for bright emerald color and intense sweet-floral essential oils.",
      categorySlug: "spices",
      regularPrice: 599,
      salePrice: 529,
      sku: "CTD-SPI-003",
      weight: "100g",
      stockQty: 7,
      lowStockThreshold: 10,
      ingredients: "100% Whole Coorg Green Cardamom Pods (8mm+).",
      benefits: "Freshens breath, supports digestion, elevates chai and desserts.",
      storageInstructions: "Store airtight away from sunlight to keep vibrant green color.",
      isFeatured: false,
      isInDemand: false,
      isBestSeller: true,
      isNewArrival: false,
      ratingAvg: 4.9,
      ratingCount: 68,
      salesCount: 240,
      images: [
        "https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "100g Pouch", sku: "CTD-SPI-003-100", weight: "100g", regularPrice: 599, salePrice: 529, stockQty: 7, isDefault: true },
      ],
    },
    {
      name: "Traditional Filter Coffee Decoction Powder",
      slug: "filter-coffee-powder-80-20",
      shortDesc: "Classic 80:20 Coorg coffee & roasted chicory South Indian blend.",
      description: "Rich, velvety, and frothy—our 80:20 filter coffee powder is ground specifically for stainless-steel South Indian filter presses for an unforgettable morning cup.",
      categorySlug: "coffee",
      regularPrice: 360,
      salePrice: 315,
      sku: "CTD-COF-002",
      weight: "250g",
      stockQty: 80,
      ingredients: "80% Coorg Arabica & Robusta Coffee, 20% Roasted Chicory.",
      benefits: "Thick decoction, strong aroma, authentic Malnad & Coorg cafe taste.",
      storageInstructions: "Transfer to an airtight steel or glass container.",
      isFeatured: false,
      isInDemand: false,
      isBestSeller: true,
      isNewArrival: false,
      ratingAvg: 4.8,
      ratingCount: 102,
      salesCount: 380,
      images: [
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
      ],
      variants: [
        { label: "250g Fine Grind", sku: "CTD-COF-002-250", weight: "250g", regularPrice: 360, salePrice: 315, stockQty: 80, isDefault: true },
        { label: "500g Fine Grind", sku: "CTD-COF-002-500", weight: "500g", regularPrice: 699, salePrice: 599, stockQty: 35, isDefault: false },
      ],
    },
  ];

  for (const p of productsData) {
    const categoryId = categoryMap.get(p.categorySlug);
    if (!categoryId) continue;

    const discountPct = Math.round(((p.regularPrice - p.salePrice) / p.regularPrice) * 100);
    const threshold = p.lowStockThreshold ?? 10;
    const stockStatus = p.stockQty <= 0 ? "OUT_OF_STOCK" : p.stockQty <= threshold ? "LOW_STOCK" : "IN_STOCK";

    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (existing) continue;

    await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        shortDesc: p.shortDesc,
        description: p.description,
        categoryId,
        regularPrice: p.regularPrice,
        salePrice: p.salePrice,
        discountPct,
        sku: p.sku,
        weight: p.weight,
        stockQty: p.stockQty,
        lowStockThreshold: threshold,
        stockStatus,
        ingredients: p.ingredients,
        benefits: p.benefits,
        storageInstructions: p.storageInstructions,
        isFeatured: p.isFeatured,
        isInDemand: p.isInDemand,
        isBestSeller: p.isBestSeller,
        isNewArrival: p.isNewArrival,
        status: "PUBLISHED",
        ratingAvg: p.ratingAvg,
        ratingCount: p.ratingCount,
        salesCount: p.salesCount,
        images: {
          create: p.images.map((url, idx) => ({ url, altText: p.name, sortOrder: idx })),
        },
        variants: {
          create: p.variants,
        },
      },
    });
  }

  // 4. Delivery Locations
  const locations = [
    { city: "Bengaluru", state: "Karnataka", pincode: "560001", deliveryFee: 40, freeAboveAmount: 999, estimatedDays: "1-2 business days", codAvailable: true },
    { city: "Bengaluru", state: "Karnataka", pincode: "560034", deliveryFee: 40, freeAboveAmount: 999, estimatedDays: "1-2 business days", codAvailable: true },
    { city: "Mysuru", state: "Karnataka", pincode: "570001", deliveryFee: 40, freeAboveAmount: 999, estimatedDays: "1-2 business days", codAvailable: true },
    { city: "Coorg (Madikeri)", state: "Karnataka", pincode: "571201", deliveryFee: 0, freeAboveAmount: 0, estimatedDays: "Same / next day", codAvailable: true },
    { city: "Mangaluru", state: "Karnataka", pincode: "575001", deliveryFee: 50, freeAboveAmount: 999, estimatedDays: "2-3 business days", codAvailable: true },
    { city: "Hyderabad", state: "Telangana", pincode: "500001", deliveryFee: 60, freeAboveAmount: 999, estimatedDays: "2-4 business days", codAvailable: true },
    { city: "Chennai", state: "Tamil Nadu", pincode: "600001", deliveryFee: 60, freeAboveAmount: 999, estimatedDays: "2-4 business days", codAvailable: true },
    { city: "Mumbai", state: "Maharashtra", pincode: "400001", deliveryFee: 70, freeAboveAmount: 999, estimatedDays: "3-5 business days", codAvailable: true },
    { city: "New Delhi", state: "Delhi", pincode: "110001", deliveryFee: 80, freeAboveAmount: 999, estimatedDays: "4-6 business days", codAvailable: true },
  ];

  for (const loc of locations) {
    await prisma.deliveryLocation.upsert({
      where: { pincode: loc.pincode },
      update: loc,
      create: loc,
    });
  }

  // 5. Banners (Hero carousel matching live Coorg To Door aesthetic)
  const existingBanners = await prisma.banner.count();
  if (existingBanners === 0) {
    await prisma.banner.createMany({
      data: [
        {
          title: "PURE WILD. DELIVERED TO YOU.",
          subtitle: "Handpicked from the wild, packed with care.",
          eyebrow: "COORG WILD COFFEE",
          ctaLabel: "SHOP NOW",
          ctaHref: "/category/coffee",
          imageUrl: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1000&q=80",
          placement: "HERO_LEFT",
          theme: "DARK",
          sortOrder: 1,
        },
        {
          title: "STRAIGHT FROM THE WILD",
          subtitle: "No additives. No chemicals. Just pure forest honey as nature intended.",
          eyebrow: "100% NATURAL",
          ctaLabel: "SHOP NOW",
          ctaHref: "/category/honey",
          imageUrl: "https://images.unsplash.com/photo-1587049633312-d628ae50a8ae?auto=format&fit=crop&w=1000&q=80",
          placement: "HERO_CENTER",
          theme: "LIGHT",
          sortOrder: 1,
        },
        {
          title: "THE TASTE OF COORG",
          subtitle: "Small-batch spices freshly harvested from our forest estate homes.",
          eyebrow: "FRESHLY HARVESTED",
          ctaLabel: "SHOP NOW",
          ctaHref: "/category/spices",
          imageUrl: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80",
          placement: "HERO_CENTER",
          theme: "LIGHT",
          sortOrder: 2,
        },
        {
          title: "WILD COORG COFFEE",
          subtitle: "Rich, bold shade-grown coffee roasted slowly in the Western Ghats.",
          eyebrow: "SLOW ROASTED",
          ctaLabel: "SHOP NOW",
          ctaHref: "/category/coffee",
          imageUrl: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=1000&q=80",
          placement: "HERO_CENTER",
          theme: "LIGHT",
          sortOrder: 3,
        },
        {
          title: "ON ORDERS ABOVE ₹999",
          subtitle: "Enjoy complimentary doorstep delivery across India.",
          badgeText: "EXCLUSIVE OFFER",
          ctaLabel: "SHOP NOW",
          ctaHref: "/products",
          placement: "HERO_RIGHT",
          theme: "DARK",
          sortOrder: 1,
        },
      ],
    });
  }

  // 6. Coupons
  const coupons = [
    {
      code: "WILD10",
      description: "10% off on orders above ₹499 (up to ₹250)",
      discountType: "PERCENT",
      discountValue: 10,
      minOrderValue: 499,
      maxDiscount: 250,
      isActive: true,
    },
    {
      code: "COORG150",
      description: "Flat ₹150 off on orders above ₹1,199",
      discountType: "FLAT",
      discountValue: 150,
      minOrderValue: 1199,
      maxDiscount: 150,
      isActive: true,
    },
    {
      code: "FIRSTORDER",
      description: "15% off for new shoppers (up to ₹300)",
      discountType: "PERCENT",
      discountValue: 15,
      minOrderValue: 399,
      maxDiscount: 300,
      isActive: true,
    },
  ];
  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {},
      create: c,
    });
  }

  // 7. Testimonials
  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          name: "Meghana Rao",
          location: "Bengaluru",
          rating: 5,
          quote: "The Wild Forest Honey tastes genuinely raw—nothing like supermarket jars. And the coffee beans smell incredible the moment you break the seal.",
          sortOrder: 1,
        },
        {
          name: "Rohan Nair",
          location: "Kochi",
          rating: 5,
          quote: "Ordered the Coorg Spice Box for my parents and they immediately asked for two more. You can tell these peppercorns were actually sun-dried on the estate.",
          sortOrder: 2,
        },
        {
          name: "Kavya Deshmukh",
          location: "Mumbai",
          rating: 5,
          quote: "Super fast delivery and thoughtful plastic-free packaging. The Coorg Harvest Gift Box was the highlight of our Diwali hampers.",
          sortOrder: 3,
        },
      ],
    });
  }

  // 8. Editable Site Settings
  const settings = [
    { key: "store_name", value: "COORG TO DOOR", group: "general", label: "Store Name" },
    { key: "store_tagline", value: "WILD PRODUCTS", group: "general", label: "Store Tagline" },
    { key: "announcement_text", value: "Free delivery on all orders above ₹999 • Use code WILD10 for 10% off", group: "announcement", label: "Announcement Bar Text" },
    { key: "hero_eyebrow", value: "FROM OUR FOREST TO YOUR HOME", group: "general", label: "Product Section Eyebrow" },
    { key: "free_shipping_threshold", value: "999", group: "shipping", label: "Free Shipping Threshold (₹)" },
    { key: "default_shipping_fee", value: "60", group: "shipping", label: "Default Shipping Fee (₹)" },
    { key: "contact_email", value: "hello@coorgtodoor.in", group: "contact", label: "Support Email" },
    { key: "contact_phone", value: "+91 98450 22334", group: "contact", label: "Support Phone / WhatsApp" },
    { key: "contact_address", value: "Estate Road, Madikeri, Kodagu (Coorg), Karnataka 571201", group: "contact", label: "Address" },
    { key: "instagram_url", value: "https://instagram.com/coorgtodoor", group: "social", label: "Instagram URL" },
    { key: "facebook_url", value: "https://facebook.com/coorgtodoor", group: "social", label: "Facebook URL" },
    { key: "youtube_url", value: "https://youtube.com/@coorgtodoor", group: "social", label: "YouTube URL" },
    { key: "seo_title", value: "Coorg To Door — Wild Products, Delivered", group: "seo", label: "Default SEO Title" },
    { key: "seo_description", value: "Shop handpicked wild coffee, forest honey, spices, herbs and natural products directly from the forests of Coorg, delivered to your door.", group: "seo", label: "Default SEO Description" },
  ];
  for (const s of settings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  // 9. Sample Reviews & Sample Order
  const coffee = await prisma.product.findUnique({ where: { slug: "coorg-wild-coffee-beans" } });
  const honey = await prisma.product.findUnique({ where: { slug: "wild-forest-honey" } });
  if (coffee && (await prisma.review.count({ where: { productId: coffee.id } })) === 0) {
    await prisma.review.createMany({
      data: [
        {
          productId: coffee.id,
          userId: demoCustomer.id,
          authorName: "Aarav Shetty",
          rating: 5,
          title: "Rich aroma & bold crema",
          comment: "Freshly roasted feel with genuine chocolatey Coorg notes. Best morning pour-over I have brewed at home.",
          isVerifiedPurchase: true,
        },
        {
          productId: coffee.id,
          authorName: "Priya Menon",
          rating: 4,
          title: "Authentic estate flavor",
          comment: "Clean medium-dark roast without bitterness. Will order the 500g pack next time.",
          isVerifiedPurchase: true,
        },
      ],
    });
  }

  if (coffee && honey && (await prisma.order.count()) === 0) {
    await prisma.order.create({
      data: {
        orderNumber: "CTD-261220-DEMO",
        invoiceNumber: "INV-2026-100001",
        userId: demoCustomer.id,
        customerName: demoCustomer.name,
        customerEmail: demoCustomer.email,
        customerPhone: "9845012345",
        shippingAddress: JSON.stringify({
          line1: "42 Indiranagar 100 Feet Road",
          line2: "Near CMH Metro",
          city: "Bengaluru",
          state: "Karnataka",
          pincode: "560034",
        }),
        deliveryCity: "Bengaluru",
        deliveryState: "Karnataka",
        deliveryPincode: "560034",
        subtotal: 1044,
        discountAmount: 0,
        deliveryCharge: 0,
        totalAmount: 1044,
        status: "DELIVERED",
        paymentMethod: "RAZORPAY",
        paymentStatus: "PAID",
        trackingNote: "Delivered to customer doorstep.",
        trackingHistory: JSON.stringify([
          { status: "PENDING", note: "Order placed", timestamp: "2026-12-17T08:30:00Z" },
          { status: "CONFIRMED", note: "Payment verified", timestamp: "2026-12-17T08:32:00Z" },
          { status: "PACKED", note: "Packed at Madikeri estate facility", timestamp: "2026-12-18T10:00:00Z" },
          { status: "SHIPPED", note: "Dispatched via express courier", timestamp: "2026-12-18T16:40:00Z" },
          { status: "DELIVERED", note: "Delivered safely", timestamp: "2026-12-20T12:15:00Z" },
        ]),
        estimatedDelivery: "20 Dec 2026",
        items: {
          create: [
            {
              productId: coffee.id,
              productName: coffee.name,
              variantLabel: "250g Whole Beans",
              imageUrl: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=400&q=80",
              sku: coffee.sku,
              unitPrice: coffee.salePrice,
              quantity: 1,
              lineTotal: coffee.salePrice,
            },
            {
              productId: honey.id,
              productName: honey.name,
              variantLabel: "500g Glass Jar",
              imageUrl: "https://images.unsplash.com/photo-1587049633312-d628ae50a8ae?auto=format&fit=crop&w=400&q=80",
              sku: honey.sku,
              unitPrice: honey.salePrice,
              quantity: 1,
              lineTotal: honey.salePrice,
            },
          ],
        },
        payments: {
          create: {
            provider: "RAZORPAY",
            razorpayOrderId: "order_demo_seed001",
            razorpayPaymentId: "pay_demo_seed001",
            amount: 1044,
            currency: "INR",
            method: "UPI",
            status: "PAID",
          },
        },
      },
    });
  }

  console.log("Seed complete!");
  console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
  console.log("Demo customer: customer@coorgtodoor.in / Customer@2026");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
