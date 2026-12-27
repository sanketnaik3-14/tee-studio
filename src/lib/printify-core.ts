/**
 * Internal Printify REST API client (V1 & V2) built to developers.printify.com specs.
 *
 * IMPORTANT:
 * - Application code in Next.js MUST import from `@/lib/printify` (which enforces `import "server-only"`).
 * - Strictly for CLI scripts (e.g. `scripts/check-printify.ts`) and future `/admin` sync jobs.
 * - NEVER call Printify endpoints during customer-facing storefront page renders.
 * - Respects Printify's 100 req/min Catalog API rate limit and <5% error-rate policy by
 *   validating inputs and token presence locally before firing HTTP requests.
 */

export const PRINTIFY_API_V1_BASE = "https://api.printify.com/v1";
export const PRINTIFY_API_V2_BASE = "https://api.printify.com/v2";
export const PRINTIFY_USER_AGENT = "FieldPressStudio/1.0";
export const PRINTIFY_CATALOG_RPM_LIMIT = 100;

export const COMFORT_COLORS_1717_BLUEPRINT_ID = 706;
export const PRINTIFY_CHOICE_PROVIDER_ID = 99;

export interface PrintifyShop {
  id: number;
  title: string;
  sales_channel: string;
}

export interface PrintifyBlueprint {
  id: number;
  title: string;
  description: string;
  brand: string;
  model: string;
  images: string[];
}

export interface PrintifySizeGuide {
  sizes?: string[];
  types?: Array<{
    name: string;
    units: string;
    ranges: Array<{
      from: string;
      to: string;
    }>;
  }>;
  [key: string]: unknown;
}

export interface PrintifyPrintProvider {
  id: number;
  title: string;
  location?: {
    address1?: string;
    address2?: string;
    city?: string;
    country?: string;
    region?: string;
    zip?: string;
  };
}

export interface PrintifyVariant {
  id: number;
  title: string;
  options: {
    color?: string;
    size?: string;
    [key: string]: string | undefined;
  };
  placeholders?: Array<{
    position: string;
    height: number;
    width: number;
  }>;
}

export interface PrintifyProviderVariantsResponse {
  id: number;
  title: string;
  variants: PrintifyVariant[];
}

export interface PrintifyShippingV2Response {
  data?: Array<{
    type?: string;
    id?: string;
    attributes?: {
      name?: string;
      [key: string]: unknown;
    };
  }>;
  links?: Record<string, string>;
  [key: string]: unknown;
}

export interface PrintifyShippingMethodV2Response {
  data?: Array<{
    type?: string;
    id?: string;
    attributes?: {
      shippingType?: string;
      country?: { code?: string };
      variantId?: number;
      handlingTime?: {
        from?: number;
        to?: number;
        value?: number;
        unit?: string;
      };
      shippingCost?: {
        firstItem?: { amount?: number; currency?: string };
        additionalItems?: { amount?: number; currency?: string };
      };
      [key: string]: unknown;
    };
  }>;
  [key: string]: unknown;
}

export class PrintifyConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PrintifyConfigError";
  }
}

export class PrintifyApiError extends Error {
  readonly status: number;
  readonly endpoint: string;
  readonly bodySnippet: string;

  constructor(status: number, endpoint: string, bodySnippet: string) {
    super(`Printify API error (${status}) on ${endpoint}: ${bodySnippet}`);
    this.name = "PrintifyApiError";
    this.status = status;
    this.endpoint = endpoint;
    this.bodySnippet = bodySnippet;
  }
}

export class PrintifyRateLimitError extends PrintifyApiError {
  readonly retryAfterSeconds: number | null;

  constructor(
    endpoint: string,
    retryAfterSeconds: number | null,
    bodySnippet: string
  ) {
    const retryHint =
      retryAfterSeconds !== null
        ? ` Retry after ${retryAfterSeconds}s.`
        : " Respect the 100 req/min catalog limit.";
    super(429, endpoint, `Rate limit exceeded.${retryHint} ${bodySnippet}`.trim());
    this.name = "PrintifyRateLimitError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function isPrintifyConfigured(): boolean {
  return Boolean(process.env.PRINTIFY_API_TOKEN?.trim());
}

function getRequiredToken(): string {
  const token = process.env.PRINTIFY_API_TOKEN?.trim();
  if (!token) {
    throw new PrintifyConfigError(
      "PRINTIFY_API_TOKEN is not set. Add a Personal Access Token (Printify -> Account -> Connections) to .env.local before calling the Printify API."
    );
  }
  return token;
}

function assertPositiveInt(name: string, value: number): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new PrintifyConfigError(
      `Invalid ${name}: expected a positive integer, received ${String(value)}.`
    );
  }
}

// Local sliding-window guard to prevent exceeding 100 catalog req/min in scripts
const recentRequestTimestamps: number[] = [];

function enforceLocalRateWindow(): void {
  const now = Date.now();
  const windowStart = now - 60_000;
  while (
    recentRequestTimestamps.length > 0 &&
    recentRequestTimestamps[0] < windowStart
  ) {
    recentRequestTimestamps.shift();
  }
  if (recentRequestTimestamps.length >= PRINTIFY_CATALOG_RPM_LIMIT - 5) {
    throw new PrintifyRateLimitError(
      "local-rate-guard",
      15,
      "Approaching Printify 100 req/min catalog rate limit."
    );
  }
  recentRequestTimestamps.push(now);
}

async function printifyRequest<T>(
  version: "v1" | "v2",
  path: string
): Promise<T> {
  const token = getRequiredToken();
  enforceLocalRateWindow();

  const base = version === "v2" ? PRINTIFY_API_V2_BASE : PRINTIFY_API_V1_BASE;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${base}${normalizedPath}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "User-Agent": PRINTIFY_USER_AGENT,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (response.status === 429) {
    const retryHeader = response.headers.get("retry-after");
    const parsedRetry = retryHeader ? Number.parseInt(retryHeader, 10) : NaN;
    const retryAfterSeconds = Number.isFinite(parsedRetry) ? parsedRetry : null;
    const text = (await response.text().catch(() => "")).slice(0, 300);
    throw new PrintifyRateLimitError(normalizedPath, retryAfterSeconds, text);
  }

  if (!response.ok) {
    const text = (await response.text().catch(() => "")).slice(0, 300);
    throw new PrintifyApiError(response.status, normalizedPath, text);
  }

  return (await response.json()) as T;
}

/** GET /v1/shops.json */
export async function getShops(): Promise<PrintifyShop[]> {
  return printifyRequest<PrintifyShop[]>("v1", "/shops.json");
}

/** GET /v1/catalog/blueprints/{blueprintId}.json */
export async function getBlueprint(
  blueprintId: number = COMFORT_COLORS_1717_BLUEPRINT_ID
): Promise<PrintifyBlueprint> {
  assertPositiveInt("blueprintId", blueprintId);
  return printifyRequest<PrintifyBlueprint>(
    "v1",
    `/catalog/blueprints/${blueprintId}.json`
  );
}

/** GET /v1/catalog/blueprints/{blueprintId}/size_guide.json */
export async function getBlueprintSizeGuide(
  blueprintId: number = COMFORT_COLORS_1717_BLUEPRINT_ID
): Promise<PrintifySizeGuide> {
  assertPositiveInt("blueprintId", blueprintId);
  return printifyRequest<PrintifySizeGuide>(
    "v1",
    `/catalog/blueprints/${blueprintId}/size_guide.json`
  );
}

/** GET /v1/catalog/blueprints/{blueprintId}/print_providers.json */
export async function getBlueprintProviders(
  blueprintId: number = COMFORT_COLORS_1717_BLUEPRINT_ID
): Promise<PrintifyPrintProvider[]> {
  assertPositiveInt("blueprintId", blueprintId);
  return printifyRequest<PrintifyPrintProvider[]>(
    "v1",
    `/catalog/blueprints/${blueprintId}/print_providers.json`
  );
}

/** GET /v1/catalog/blueprints/{blueprintId}/print_providers/{providerId}/variants.json */
export async function getProviderVariants(
  blueprintId: number = COMFORT_COLORS_1717_BLUEPRINT_ID,
  providerId: number = PRINTIFY_CHOICE_PROVIDER_ID
): Promise<PrintifyProviderVariantsResponse> {
  assertPositiveInt("blueprintId", blueprintId);
  assertPositiveInt("providerId", providerId);
  return printifyRequest<PrintifyProviderVariantsResponse>(
    "v1",
    `/catalog/blueprints/${blueprintId}/print_providers/${providerId}/variants.json`
  );
}

/** GET /v2/catalog/blueprints/{blueprintId}/print_providers/{providerId}/shipping.json */
export async function getProviderShippingV2(
  blueprintId: number = COMFORT_COLORS_1717_BLUEPRINT_ID,
  providerId: number = PRINTIFY_CHOICE_PROVIDER_ID
): Promise<PrintifyShippingV2Response> {
  assertPositiveInt("blueprintId", blueprintId);
  assertPositiveInt("providerId", providerId);
  return printifyRequest<PrintifyShippingV2Response>(
    "v2",
    `/catalog/blueprints/${blueprintId}/print_providers/${providerId}/shipping.json`
  );
}

/** GET /v2/catalog/blueprints/{blueprintId}/print_providers/{providerId}/shipping/{method}.json */
export async function getProviderShippingMethodV2(
  blueprintId: number = COMFORT_COLORS_1717_BLUEPRINT_ID,
  providerId: number = PRINTIFY_CHOICE_PROVIDER_ID,
  method: "standard" | "priority" | "express" | "economy" = "standard"
): Promise<PrintifyShippingMethodV2Response> {
  assertPositiveInt("blueprintId", blueprintId);
  assertPositiveInt("providerId", providerId);
  return printifyRequest<PrintifyShippingMethodV2Response>(
    "v2",
    `/catalog/blueprints/${blueprintId}/print_providers/${providerId}/shipping/${method}.json`
  );
}
