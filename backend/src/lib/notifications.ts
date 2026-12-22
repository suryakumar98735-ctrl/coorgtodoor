import { prisma } from "./prisma";

export async function logNotification(params: {
  orderId?: string | null;
  channel?: "EMAIL" | "WHATSAPP";
  recipient: string;
  subject?: string;
  body: string;
}) {
  const channel = params.channel ?? "EMAIL";
  const status = "LOGGED";

  // In production with SMTP/WhatsApp env keys configured, send externally here.
  // Always persist an audit log so admins can verify notifications in /admin.
  try {
    await prisma.notificationLog.create({
      data: {
        orderId: params.orderId ?? null,
        channel,
        recipient: params.recipient,
        subject: params.subject ?? null,
        body: params.body,
        status,
      },
    });
  } catch (err) {
    console.error("[notification log error]", err);
  }

  if (process.env.NODE_ENV !== "production") {
    console.log(`[${channel}] To: ${params.recipient} | ${params.subject ?? ""}`);
  }
}
