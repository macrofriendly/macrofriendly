// Product lookup by EAN: the user's own rows first, then Open Food Facts (API v2).
// Field names match the `products` table columns. Nutrients are per 100 g or 100 ml.
import Constants from "expo-constants";
import { supabase } from "./supabase";

export type Product = {
  ean: string;
  name: string;
  brand: string | null;
  base_unit: "g" | "ml";
  energy_kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number | null;
  sugars_g: number | null;
  saturated_fat_g: number | null;
  salt_g: number | null;
  package_size: number | null;
};

export type SavedProduct = Product & { id: string };

// Columns that are NOT NULL in the database but that Open Food Facts may lack.
export const requiredFields = ["name", "energy_kcal", "carbs_g", "protein_g", "fat_g"] as const;
export type RequiredField = (typeof requiredFields)[number];

// What Open Food Facts returned. Not savable until completeProduct() turns it into a Product.
export type ProductDraft = Omit<Product, RequiredField> & { [K in RequiredField]: Product[K] | null };

// Exclusive upper bounds of numeric(6,2) / numeric(7,2) nutrients and numeric(8,2) package_size.
const NUTRIENT_LIMIT = 10_000;
const PACKAGE_LIMIT = 1_000_000;

// 8, 12 or 13 digits with a valid GS1 check digit; 12-digit codes get a leading 0.
export function parseEan(input: string): string | null {
  const code = input.replace(/\s/g, "");
  if (!/^(\d{8}|\d{12}|\d{13})$/.test(code)) return null;
  const sum = [...code].reverse().reduce((total, digit, i) => total + Number(digit) * (i % 2 ? 3 : 1), 0);
  if (sum % 10 !== 0) return null;
  return code.length === 12 ? `0${code}` : code;
}

// null (never 0) for anything missing, negative or too big for the column.
function readNumber(value: unknown, limit = NUTRIENT_LIMIT): number | null {
  const n = typeof value === "number" ? value : typeof value === "string" ? parseFloat(value) : NaN;
  if (!Number.isFinite(n) || n < 0) return null;
  // Round as the column does before checking the limit: 9999.999 would overflow.
  const rounded = Math.round(n * 100) / 100;
  return rounded < limit ? rounded : null;
}

// A number typed by the user: comma or dot decimals, nothing else ("12abc" is rejected).
export function parseAmount(text: string): number | null {
  const value = text.trim();
  if (!/^(\d+([.,]\d*)?|[.,]\d+)$/.test(value)) return null;
  return readNumber(value.replace(",", "."));
}

// The draft plus what the user typed for its missing values; null while something is still missing.
export function completeProduct(draft: ProductDraft, typed: Partial<Record<RequiredField, string>>): Product | null {
  const name = draft.name ?? typed.name?.trim();
  const energy_kcal = draft.energy_kcal ?? parseAmount(typed.energy_kcal ?? "");
  const carbs_g = draft.carbs_g ?? parseAmount(typed.carbs_g ?? "");
  const protein_g = draft.protein_g ?? parseAmount(typed.protein_g ?? "");
  const fat_g = draft.fat_g ?? parseAmount(typed.fat_g ?? "");
  if (!name || energy_kcal === null || carbs_g === null || protein_g === null || fat_g === null) return null;
  return { ...draft, name, energy_kcal, carbs_g, protein_g, fat_g };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readText(value: unknown): string | null {
  return (typeof value === "string" && value.trim()) || null;
}

export async function fetchFromOff(ean: string, language: string): Promise<ProductDraft | "notFound" | "busy"> {
  // `quantity` is never read, but without it v2 omits product_quantity and its unit when nutriments is requested.
  const fields = `product_name,product_name_${language},brands,quantity,product_quantity,product_quantity_unit,nutriments`;
  const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${ean}?fields=${fields}`, {
    // Open Food Facts asks every app to identify itself.
    headers: {
      "User-Agent": `MacroFriendly/${Constants.expoConfig?.version} (https://github.com/macrofriendly/macrofriendly)`,
    },
    credentials: "omit",
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status === 404) return "notFound";
  if (response.status === 429 || response.status === 503) return "busy";
  if (!response.ok) throw new Error(`Open Food Facts answered ${response.status}`);

  const body: unknown = await response.json();
  if (isRecord(body) && body.status === 0) return "notFound";
  if (!isRecord(body) || !isRecord(body.product)) throw new Error("Unexpected Open Food Facts response");
  const product = body.product;
  const nutriments = isRecord(product.nutriments) ? product.nutriments : {};

  return {
    ean,
    name: readText(product[`product_name_${language}`]) ?? readText(product.product_name),
    brand: readText(product.brands),
    base_unit: product.product_quantity_unit === "ml" ? "ml" : "g",
    energy_kcal: readNumber(nutriments["energy-kcal_100g"]),
    protein_g: readNumber(nutriments.proteins_100g),
    carbs_g: readNumber(nutriments.carbohydrates_100g),
    fat_g: readNumber(nutriments.fat_100g),
    fiber_g: readNumber(nutriments.fiber_100g),
    sugars_g: readNumber(nutriments.sugars_100g),
    saturated_fat_g: readNumber(nutriments["saturated-fat_100g"]),
    salt_g: readNumber(nutriments.salt_100g),
    // The column requires > 0.
    package_size: readNumber(product.product_quantity, PACKAGE_LIMIT) || null,
  };
}

export async function findSaved(ean: string): Promise<SavedProduct | null> {
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, ean, name, brand, base_unit, energy_kcal, protein_g, carbs_g, fat_g, fiber_g, sugars_g, saturated_fat_g, salt_g, package_size",
    )
    .eq("ean", ean)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// Insert only, so a row the user already has (and may have corrected) is never overwritten.
export async function saveProduct(product: Product): Promise<SavedProduct> {
  const { error } = await supabase.from("products").insert({ ...product, source: "off" });
  // 23505: unique violation, the user already has this EAN.
  if (error && error.code !== "23505") throw error;
  const saved = await findSaved(product.ean);
  if (!saved) throw new Error("Saved product not found");
  return saved;
}

export async function deleteProduct(id: string): Promise<void> {
  const { data, error } = await supabase.from("products").delete().eq("id", id).select("id");
  if (error) throw error;
  if (data.length > 0) return;
  // RLS turns a forbidden delete into "0 rows". Already gone is fine; still there is a failure.
  const check = await supabase.from("products").select("id").eq("id", id).maybeSingle();
  if (check.error) throw check.error;
  if (check.data) throw new Error("Product was not deleted");
}

// Self-check of the two parsers (fails at startup in development).
if (__DEV__) {
  const checks: [string, unknown, unknown][] = [
    ["EAN-13 with spaces", parseEan("3 017624 010701"), "3017624010701"],
    ["12 digits", parseEan("034000470693"), "0034000470693"],
    ["wrong check digit", parseEan("3017624010702"), null],
    ["empty number", readNumber(""), null],
    ["number rounding up to the limit", readNumber(9999.999), null],
    ["typed zero", parseAmount("0"), 0],
    ["typed comma", parseAmount("12,5"), 12.5],
    ["typed text", parseAmount("12abc"), null],
    ["typed nothing", parseAmount(""), null],
  ];
  for (const [label, actual, expected] of checks) {
    if (actual !== expected) throw new Error(`products self-check failed: ${label}`);
  }
}
