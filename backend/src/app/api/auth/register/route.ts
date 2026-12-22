import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createSession,
  generateSecureToken,
  hashPassword,
  mergeGuestCartIntoUser,
  toSafeUser,
} from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { logNotification } from "@/lib/notifications";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const rl = checkRateLimit({
    key: `register:${getClientIp(req)}`,
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { name, email, phone, password } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const verificationToken = generateSecureToken();

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        passwordHash,
        role: "CUSTOMER",
        verificationToken,
      },
    });

    await createSession(user.id);
    await mergeGuestCartIntoUser(user.id);

    const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/auth/verify-email?token=${verificationToken}`;
    await logNotification({
      channel: "EMAIL",
      recipient: user.email,
      subject: "Verify your Coorg To Door account",
      body: `Welcome to Coorg To Door, ${user.name}! Verify your email here: ${verifyUrl}`,
    });

    return NextResponse.json(
      {
        user: toSafeUser(user),
        message: "Account created successfully.",
        verificationPreviewUrl: process.env.NODE_ENV !== "production" ? verifyUrl : undefined,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[register error]", err);
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}
