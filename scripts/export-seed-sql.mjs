/**
 * Export seed JSON → supabase/seed.sql (INSERT statements).
 * Usage:
 *   node scripts/export-seed-sql.mjs [path-to-seed.json]
 *
 * Default input: supabase/.seed-cache.json (gitignored; produced by import:baogia).
 * Run AFTER applying migrations. Does not create users/profiles.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const inputPath =
  process.argv[2] || path.join(root, "supabase/.seed-cache.json");
const out = path.join(root, "supabase/seed.sql");

if (!fs.existsSync(inputPath)) {
  console.error(
    `Seed JSON not found: ${inputPath}\nRun: npm run import:baogia -- path/to/baogia.xlsx`,
  );
  process.exit(1);
}

const seed = JSON.parse(fs.readFileSync(inputPath, "utf8"));

function esc(s) {
  if (s == null) return "NULL";
  return `'${String(s).replace(/'/g, "''")}'`;
}

/** Ensure product codes are unique case-insensitively (DB unique index). */
function ensureUniqueProductCodes(materials) {
  const seen = new Set();
  let fixed = 0;
  for (const m of materials) {
    let code = String(m.productCode ?? "").trim() || "MAT-0000";
    let key = code.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      m.productCode = code;
      continue;
    }
    let n = 1;
    while (seen.has(`${code}-${n}`.toLowerCase())) n++;
    code = `${code}-${n}`;
    m.productCode = code;
    seen.add(code.toLowerCase());
    fixed++;
  }
  if (fixed) console.warn(`Fixed ${fixed} duplicate product_code values`);
  return materials;
}

ensureUniqueProductCodes(seed.materials ?? []);

const lines = [];
lines.push("-- Auto-generated seed (do not edit by hand)");
lines.push("-- Apply after 20260711000000_init.sql");
lines.push("BEGIN;");
lines.push("");

for (const c of seed.categories) {
  lines.push(
    `INSERT INTO public.categories (id, name, slug, sort_order, created_at, deleted_at) VALUES (${esc(c.id)}, ${esc(c.name)}, ${esc(c.slug)}, ${c.sortOrder ?? 0}, ${esc(c.createdAt)}, NULL) ON CONFLICT (id) DO NOTHING;`,
  );
}
lines.push("");
for (const s of seed.suppliers) {
  lines.push(
    `INSERT INTO public.suppliers (id, name, created_at, deleted_at) VALUES (${esc(s.id)}, ${esc(s.name)}, ${esc(s.createdAt)}, NULL) ON CONFLICT (id) DO NOTHING;`,
  );
}
lines.push("");
for (const u of seed.units) {
  lines.push(
    `INSERT INTO public.units (id, name, created_at, deleted_at) VALUES (${esc(u.id)}, ${esc(u.name)}, ${esc(u.createdAt)}, NULL) ON CONFLICT (id) DO NOTHING;`,
  );
}
lines.push("");
for (const m of seed.materials) {
  lines.push(
    `INSERT INTO public.materials (id, name, product_code, specification, category_id, supplier_id, unit_id, current_unit_price, currency, price_updated_at, note, created_at, updated_at, deleted_at) VALUES (${esc(m.id)}, ${esc(m.name)}, ${esc(m.productCode)}, ${esc(m.specification)}, ${esc(m.categoryId)}, ${esc(m.supplierId)}, ${esc(m.unitId)}, ${Number(m.currentUnitPrice)}, 'VND', ${esc(m.priceUpdatedAt)}, ${esc(m.note)}, ${esc(m.createdAt)}, ${esc(m.priceUpdatedAt)}, NULL) ON CONFLICT (id) DO NOTHING;`,
  );
}
lines.push("");
for (const h of seed.priceHistory ?? []) {
  lines.push(
    `INSERT INTO public.price_history (id, material_id, unit_price, currency, note, updated_by, effective_at) VALUES (${esc(h.id)}, ${esc(h.materialId)}, ${Number(h.unitPrice)}, 'VND', ${esc(h.note)}, NULL, ${esc(h.createdAt)}) ON CONFLICT (id) DO NOTHING;`,
  );
}

lines.push("");
lines.push("COMMIT;");
lines.push("");

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, lines.join("\n"), "utf8");
console.log(`Wrote ${out}`);
console.log({
  categories: seed.categories.length,
  suppliers: seed.suppliers.length,
  units: seed.units.length,
  materials: seed.materials.length,
  priceHistory: (seed.priceHistory ?? []).length,
});
