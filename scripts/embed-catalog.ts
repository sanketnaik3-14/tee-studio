import { GoogleGenAI } from "@google/genai";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, isNull } from "drizzle-orm";
import * as schema from "../src/db/schema";

const EMBEDDING_MODEL = "gemini-embedding-2";
const OUTPUT_DIMENSIONS = 768;

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log(
      "GEMINI_API_KEY is not set in .env.local. Skipping embedding generation until configured."
    );
    process.exit(0);
  }

  const connectionUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!connectionUrl) {
    throw new Error("Missing DIRECT_URL or DATABASE_URL environment variable.");
  }

  const sqlClient = neon(connectionUrl);
  const db = drizzle(sqlClient, { schema });
  const ai = new GoogleGenAI({ apiKey });

  const pending = await db
    .select()
    .from(schema.products)
    .where(isNull(schema.products.embedding));

  if (pending.length === 0) {
    console.log("All products already have 768-dim embeddings.");
    return;
  }

  console.log(
    `Generating ${OUTPUT_DIMENSIONS}-dim ${EMBEDDING_MODEL} vectors for ${pending.length} products...`
  );

  let updated = 0;
  for (const product of pending) {
    const documentText = [
      `title: ${product.title}`,
      `text: ${product.designConceptHeading}. ${product.designConceptBody}`,
      `Collection: ${product.primaryCollectionSlug}.`,
      `Format: ${product.designFormat}. Style: ${product.artStyle}.`,
      `Moods: ${product.moods.join(", ")}. Fit: ${product.blankFit}.`,
    ].join(" | ");

    const response = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: documentText,
      config: {
        outputDimensionality: OUTPUT_DIMENSIONS,
      },
    });

    const values = response.embeddings?.[0]?.values;
    if (!values || values.length !== OUTPUT_DIMENSIONS) {
      throw new Error(
        `Unexpected embedding dimensions for ${product.slug}: got ${values?.length ?? 0}`
      );
    }

    await db
      .update(schema.products)
      .set({ embedding: values })
      .where(eq(schema.products.id, product.id));

    updated += 1;
    console.log(`  [${updated}/${pending.length}] Embedded ${product.slug}`);
  }

  console.log(`Done! Saved ${updated} product embeddings to Neon.`);
}

main().catch((err) => {
  console.error("Embedding script failed:", err);
  process.exit(1);
});
