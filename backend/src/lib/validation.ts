import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number")
    .optional()
    .or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Invalid reset token"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default("Home"),
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  phone: z.string().trim().min(10, "Enter a valid phone number").max(15),
  line1: z.string().trim().min(4, "Address line 1 is required").max(200),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  isDefault: z.boolean().optional(),
});

export const cartAddSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional().nullable(),
  quantity: z.number().int().min(1).max(50).default(1),
});

export const cartUpdateSchema = z.object({
  quantity: z.number().int().min(1).max(50),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required"),
  customerEmail: z.string().trim().email("Valid email is required").toLowerCase(),
  customerPhone: z.string().trim().min(10, "Valid phone number is required"),
  line1: z.string().trim().min(4, "Delivery address is required"),
  line2: z.string().trim().optional().or(z.literal("")),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  paymentMethod: z.enum(["RAZORPAY", "COD", "UPI", "CARD", "NETBANKING"]).default("RAZORPAY"),
  couponCode: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().max(400).optional().or(z.literal("")),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().or(z.literal("")),
  comment: z.string().trim().min(5, "Please write at least 5 characters").max(1000),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  subject: z.string().trim().min(2).max(150),
  message: z.string().trim().min(10).max(2000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(150),
  slug: z.string().trim().optional(),
  shortDesc: z.string().trim().max(300).optional().or(z.literal("")),
  description: z.string().trim().min(10),
  categoryId: z.string().min(1),
  regularPrice: z.number().positive(),
  salePrice: z.number().positive(),
  sku: z.string().trim().min(2).max(60),
  weight: z.string().trim().min(1).max(40).default("250g"),
  stockQty: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(10),
  ingredients: z.string().trim().optional().or(z.literal("")),
  benefits: z.string().trim().optional().or(z.literal("")),
  origin: z.string().trim().optional().or(z.literal("")),
  storageInstructions: z.string().trim().optional().or(z.literal("")),
  isFeatured: z.boolean().default(false),
  isInDemand: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  status: z.enum(["PUBLISHED", "DRAFT"]).default("PUBLISHED"),
  imageUrls: z.array(z.string().trim().min(1)).optional(),
  images: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        publicId: z.string().trim().optional().nullable(),
      })
    )
    .optional(),
  seoTitle: z.string().trim().max(150).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(300).optional().or(z.literal("")),
});
