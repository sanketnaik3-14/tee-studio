import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(80),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(120),
  orderNumber: z.string().trim().max(50).optional().default(""),
  topic: z.enum([
    "Sizing & Fit",
    "Order Status",
    "30-Day Print & Quality Guarantee",
    "General Question",
  ]),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters so our team can help.")
    .max(2000, "Message must be 2,000 characters or fewer."),
  website: z.string().optional().default(""),
});

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = contactSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the highlighted form fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Honeypot trap: silently accept spam bots without storing in Neon
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, id: null }, { status: 201 });
  }

  const messageId = `msg-${crypto.randomUUID()}`;
  await db.insert(contactMessages).values({
    id: messageId,
    name: data.name,
    email: data.email,
    orderNumber: data.orderNumber || null,
    topic: data.topic,
    message: data.message,
    status: "new",
  });

  return NextResponse.json({ ok: true, id: messageId }, { status: 201 });
}
