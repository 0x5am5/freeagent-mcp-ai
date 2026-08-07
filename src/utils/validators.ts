import { z } from 'zod';

// Common validation schemas
export const idSchema = z.string().regex(/^\d+$/, 'Must be a numeric ID');

export const dateSchema = z.string().regex(
  /^\d{4}-\d{2}-\d{2}$/,
  'Date must be in YYYY-MM-DD format'
);

export const amountSchema = z.number()
  .min(-999999999.99, 'Amount too small')
  .max(999999999.99, 'Amount too large');

export const currencySchema = z.string()
  .regex(/^[A-Z]{3}$/, 'Currency must be a 3-letter ISO code')
  .transform((val) => val.toUpperCase());

export const emailSchema = z.string().email('Invalid email address');

export const urlSchema = z.string().url('Invalid URL');

// FreeAgent-specific URL to ID extraction
export function extractId(url: string): string {
  const match = url.match(/\/(\d+)$/);
  return match?.[1] ?? url;
}

export function extractEntityType(url: string): string {
  const match = url.match(/\/v2\/(\w+)\/\d+$/);
  return match?.[1] ?? 'unknown';
}

// Build FreeAgent URL from ID
export function buildUrl(entityType: string, id: string, baseUrl: string): string {
  return `${baseUrl}/${entityType}/${id}`;
}

// Full FreeAgent API entity URL (production or sandbox) — the only URLs accepted as entity references
const FREEAGENT_ENTITY_URL_PATTERN = /^https:\/\/api(?:\.sandbox)?\.freeagent\.com\/v2\/[a-z_]+\/\d+$/;

/**
 * Normalises an entity reference to a full FreeAgent API URL.
 * Accepts a numeric ID or an existing FreeAgent API entity URL; rejects anything
 * else so values can never redirect a request path or reference a foreign host.
 */
function normalizeEntityRef(input: string, entityType: string, baseUrl: string): string {
  if (/^\d+$/.test(input)) {
    return buildUrl(entityType, input, baseUrl);
  }
  if (FREEAGENT_ENTITY_URL_PATTERN.test(input)) {
    return input;
  }
  throw new Error(
    `Invalid ${entityType} reference: must be a numeric ID or a FreeAgent API URL`
  );
}

// Parse numeric string to number (FreeAgent returns numbers as strings)
export function parseNumericString(value: string | undefined | null): number {
  if (value === undefined || value === null || value === '') {
    return 0;
  }
  const parsed = parseFloat(value);
  return isNaN(parsed) ? 0 : parsed;
}

// Validate and transform contact ID (accepts both URL and numeric ID)
export function normalizeContactId(input: string, baseUrl: string): string {
  return normalizeEntityRef(input, 'contacts', baseUrl);
}

// Validate and transform project ID
export function normalizeProjectId(input: string, baseUrl: string): string {
  return normalizeEntityRef(input, 'projects', baseUrl);
}

// Validate and transform invoice ID
export function normalizeInvoiceId(input: string, baseUrl: string): string {
  return normalizeEntityRef(input, 'invoices', baseUrl);
}

// Validate and transform bill ID
export function normalizeBillId(input: string, baseUrl: string): string {
  return normalizeEntityRef(input, 'bills', baseUrl);
}

// Validate and transform bank account ID
export function normalizeBankAccountId(input: string, baseUrl: string): string {
  return normalizeEntityRef(input, 'bank_accounts', baseUrl);
}

// Validate and transform bank transaction ID
export function normalizeBankTransactionId(input: string, baseUrl: string): string {
  return normalizeEntityRef(input, 'bank_transactions', baseUrl);
}

// Validate and transform category URL
export function normalizeCategoryUrl(input: string, baseUrl: string): string {
  return normalizeEntityRef(input, 'categories', baseUrl);
}
