import { NextResponse } from "next/server";
import { z } from "zod";

const trackOrderSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .min(3, "Please enter a valid order number (at least 3 characters).")
    .max(50),
  email: z
    .string()
    .trim()
    .email("Please enter the email address used at checkout.")
    .max(120),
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

  const parsed = trackOrderSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please enter a valid order number and email address.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  // Orders & Printify fulfillment webhooks are wired in Step 4.
  // Return an honest 404 lookup response directing buyers to support or their confirmation email.
  return NextResponse.json(
    {
      found: false,
      orderNumber: parsed.data.orderNumber.toUpperCase(),
      message:
        "We couldn't find an order matching that order number and email address. Please check your shipping confirmation email for live carrier tracking, or contact our studio team for help.",
    },
    { status: 404 }
  );
}
