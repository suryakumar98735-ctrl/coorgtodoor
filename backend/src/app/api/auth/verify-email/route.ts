import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  if (!token) {
    return NextResponse.redirect(new URL("/login?verified=invalid", req.url));
  }

  // Uses findFirst so nullable verificationToken works without @unique on MongoDB
  const user = await prisma.user.findFirst({ where: { verificationToken: token } });
  if (!user) {
    return NextResponse.redirect(new URL("/login?verified=invalid", req.url));
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerifiedAt: new Date(), verificationToken: null },
  });

  return NextResponse.redirect(new URL("/profile?verified=1", req.url));
}
