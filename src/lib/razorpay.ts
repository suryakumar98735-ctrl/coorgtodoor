import crypto from "crypto";

const KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || "";

export function isRazorpayLiveConfigured(): boolean {
  return Boolean(KEY_ID && KEY_SECRET);
}

export function getRazorpayPublicKey(): string {
  return process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || KEY_ID || "";
}

function isSimulationAllowed(): boolean {
  // Never allow simulated/fake payments on live Vercel production deployments
  if (process.env.VERCEL_ENV === "production") {
    return false;
  }
  return !isRazorpayLiveConfigured();
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
  } catch {
    return false;
  }
}

export interface RazorpayOrderResult {
  id: string;
  amount: number; // paise
  currency: string;
  status: string;
  simulated: boolean;
}

export async function createRazorpayOrder(params: {
  amountInRupees: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrderResult> {
  const amountPaise = Math.round(params.amountInRupees * 100);

  if (!isRazorpayLiveConfigured()) {
    if (!isSimulationAllowed()) {
      throw new Error(
        "Razorpay keys are missing in production. Please configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
      );
    }
    const simulatedId = `order_test_${crypto.randomBytes(8).toString("hex")}`;
    return {
      id: simulatedId,
      amount: amountPaise,
      currency: "INR",
      status: "created",
      simulated: true,
    };
  }

  const auth = Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: params.receipt,
      notes: params.notes ?? {},
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Razorpay order creation failed: ${errText}`);
  }

  const data = await res.json();
  return {
    id: data.id,
    amount: data.amount,
    currency: data.currency,
    status: data.status,
    simulated: false,
  };
}

export function verifyRazorpaySignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  if (!params.razorpayOrderId || !params.razorpayPaymentId || !params.razorpaySignature) {
    return false;
  }

  if (!isRazorpayLiveConfigured()) {
    if (!isSimulationAllowed()) return false;
    const secret = process.env.AUTH_SECRET || "local-dev-secret";
    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`)
      .digest("hex");
    return timingSafeHexEqual(params.razorpaySignature, expected);
  }

  const expected = crypto
    .createHmac("sha256", KEY_SECRET)
    .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`)
    .digest("hex");

  return timingSafeHexEqual(params.razorpaySignature, expected);
}

export function signTestPayment(razorpayOrderId: string, razorpayPaymentId: string): string {
  const secret = process.env.AUTH_SECRET || "local-dev-secret";
  return crypto
    .createHmac("sha256", secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
}

export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = WEBHOOK_SECRET || KEY_SECRET;
  if (!secret || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return timingSafeHexEqual(signature, expected);
}
