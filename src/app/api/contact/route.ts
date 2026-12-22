import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/validation";
import { logNotification } from "@/lib/notifications";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const rl = checkRateLimit({
    key: `contact:${getClientIp(req)}`,
    limit: 6,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please fill all required fields" },
        { status: 400 }
      );
    }

    const msg = await prisma.contactMessage.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
      },
    });

    await logNotification({
      channel: "EMAIL",
      recipient: process.env.SEED_ADMIN_EMAIL || "admin@coorgtodoor.in",
      subject: `Contact Form: ${msg.subject}`,
      body: `From: ${msg.name} (${msg.email})\n\n${msg.message}`,
    });

    return NextResponse.json(
      { message: "Thank you for reaching out! We will reply within 24 hours.", id: msg.id },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/contact]", err);
    return NextResponse.json({ error: "Failed to submit message" }, { status: 500 });
  }
}
