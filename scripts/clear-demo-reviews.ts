import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import * as schema from "../src/db/schema";

async function main() {
  const connectionUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!connectionUrl) {
    throw new Error(
      "Missing DIRECT_URL or DATABASE_URL in environment. Ensure .env.local is configured."
    );
  }

  const client = neon(connectionUrl);
  const db = drizzle(client, { schema });

  const deleted = await db
    .delete(schema.reviews)
    .where(eq(schema.reviews.isDemo, true))
    .returning({ id: schema.reviews.id });

  console.log(`Removed ${deleted.length} demo review(s) from Neon.`);
}

main().catch((err) => {
  console.error("Failed to clear demo reviews:", err);
  process.exit(1);
});
