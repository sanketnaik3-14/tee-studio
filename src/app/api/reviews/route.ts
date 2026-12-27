import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { products, reviews } from "@/db/schema";

const reviewSchema = z.object({
  productId: z.string().trim().min(1).max(120),
  authorName: z.string().trim().min(2, "Please enter your name (at least 2 characters).").max(60),
  reviewerEmail: z.string().trim().email("Please enter a valid email address.").max(120),
  rating: z.coerce.number().int().min(1).max(5),
  fitRating: z.enum(["runs_small", "true_to_size", "runs_large"]),
  sizePurchased: z.enum(["S", "M", "L", "XL", "2XL"]),
  authorLocation: z.string().trim().max(80).optional().default(""),
  height: z.string().trim().max(30).optional().default(""),
  orderNumber: z.string().trim().max(50).optional().default(""),
  body: z
    .string()
    .trim()
    .min(15, "Please share at least 15 characters about the fit and feel.")
    .max(1000, "Review must be 1,000 characters or fewer."),
  website: z.string().optional().default(""),
});

const FIT_READABLE_LABEL: Record<
  "runs_small" | "true_to_size" | "runs_large",
  string
> = {
  runs_small: "Runs Small",
  true_to_size: "True to Size",
  runs_large: "Runs Large",
};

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

  const parsed = reviewSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the highlighted review fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Honeypot trap: silently accept spam bots without writing to Neon
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, id: null }, { status: 201 });
  }

  const productRows = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.id, data.productId), eq(products.status, "active")))
    .limit(1);

  if (productRows.length === 0) {
    return NextResponse.json(
      { error: "Product not found." },
      { status: 404 }
    );
  }

  const reviewId = `rev-${crypto.randomUUID()}`;
  const fitLabel = `Size ${data.sizePurchased} · ${FIT_READABLE_LABEL[data.fitRating]}`;

  await db.insert(reviews).values({
    id: reviewId,
    productId: data.productId,
    author: data.authorName,
    reviewerEmail: data.reviewerEmail,
    location: data.authorLocation || null,
    height: data.height || null,
    orderNumber: data.orderNumber || null,
    sizePurchased: data.sizePurchased,
    fitLabel,
    fitRating: data.fitRating,
    rating: data.rating,
    quote: data.body,
    photoSrc: null,
    photoAlt: null,
    verified: false,
    verifiedBuyer: false,
    isDemo: false,
    status: "pending",
  });

  return NextResponse.json({ ok: true, id: reviewId }, { status: 201 });
}
