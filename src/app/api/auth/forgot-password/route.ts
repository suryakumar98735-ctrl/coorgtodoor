import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateSecureToken, hashToken } from "@/lib/auth";
import { forgotPasswordSchema } from "@/lib/validation";
import { logNotification } from "@/lib/notifications";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const rl = checkRateLimit({
    key: `forgot:${getClientIp(req)}`,
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    let previewUrl: string | undefined;

    if (user) {
      const rawToken = generateSecureToken();
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await prisma.passwordResetToken.create({
        data: { userId: user.id, tokenHash, expiresAt },
      });

      const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reset-password?token=${rawToken}`;
      previewUrl = process.env.NODE_ENV !== "production" ? resetUrl : undefined;

      await logNotification({
        channel: "EMAIL",
        recipient: user.email,
        subject: "Reset your Coorg To Door password",
        body: `Click here to reset your password (valid for 1 hour): ${resetUrl}`,
      });
    }

    // Always return generic success message to prevent email enumeration
    return NextResponse.json({
      message: "If an account exists for that email, we have sent password reset instructions.",
      resetPreviewUrl: previewUrl,
    });
  } catch (err) {
    console.error("[forgot-password error]", err);
    return NextResponse.json({ error: "Unable to process request" }, { status: 500 });
  }
}
