/**
 * Import materials from Excel → supabase/.seed-cache.json + supabase/seed.sql
 * Usage: node scripts/import-baogia.mjs [path-to-xlsx]
 *
 * Does NOT write into src/ (no seed-materials.json). Apply seed.sql in Supabase SQL Editor.
 */
import XLSX from "xlsx";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const defaultXlsx = "D:/Baogia/baogia.xlsx";
const xlsxPath = process.argv[2] || defaultXlsx;
const outPath = path.join(root, "supabase/.seed-cache.json");

const uuid = () => crypto.randomUUID();

function parsePrice(v) {
  if (v == null || v === "") return null;
  if (typeof v === "number" && !Number.isNaN(v)) return v;
  const s = String(v).replace(/[^\d.,-]/g, "").replace(/,/g, "").trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function cell(row, i) {
  if (!row || i == null || i < 0) return null;
  const v = row[i];
  if (v == null) return null;
  const s = String(v).trim();
  return s === "" ? null : s;
}

function normalizeUnit(u) {
  if (!u) return "Cái";
  const t = u.trim();
  const map = {
    cay: "Cây",
    cây: "Cây",
    cuon: "Cuộn",
    cuộn: "Cuộn",
    thung: "Thùng",
    thùng: "Thùng",
    bo: "Bộ",
    bộ: "Bộ",
    cai: "Cái",
    cái: "Cái",
    con: "Con",
    kg: "Kg",
    m: "Mét",
    met: "Mét",
    mét: "Mét",
    doi: "Đôi",
    đôi: "Đôi",
    chai: "Chai",
    binh: "Bình",
    bình: "Bình",
    bong: "Bóng",
    bóng: "Bóng",
    hop: "Hộp",
    hộp: "Hộp",
    lon: "Lon",
  };
  return map[t.toLowerCase()] || t;
}

function guessCategory(name) {
  const n = (name || "").toLowerCase();
  if (/ống nhựa|pvc|pcv|keo dán ống|van cầu|nối pvc|co 45|co pvc|t pvc/.test(n))
    return "Ống nhựa & phụ kiện";
  if (/ống|hộp đen|la bo|láp|lưới|u100|thép|kẽm|ban ma|chấn|inox/.test(n))
    return "Thép & kim loại";
  if (/hóa chất|dung môi|mek|toluen|sáp|wax|sợi thủy tinh/.test(n))
    return "Hóa chất & composite";
  if (/bóng|led|điện|bán nguyệt/.test(n)) return "Điện & chiếu sáng";
  if (/sơn|bao tay|bả |bạt|bao tải|gas|bit |bít /.test(n))
    return "Vật tư phụ & bảo hộ";
  return "Vật tư khác";
}

function findHeaderRow(rows) {
  for (let i = 0; i < Math.min(15, rows.length); i++) {
    const r = rows[i] || [];
    const joined = r
      .map((x) => (x == null ? "" : String(x).toLowerCase()))
      .join("|");
    if (
      joined.includes("stt") &&
      (joined.includes("tên") ||
        joined.includes("quy cách") ||
        joined.includes("đơn giá") ||
        joined.includes("don gia"))
    ) {
      return i;
    }
  }
  return -1;
}

function mapColumns(headerRow) {
  const cols = { stt: -1, name: -1, spec: -1, unit: -1, note: -1, prices: [] };
  (headerRow || []).forEach((h, i) => {
    if (h == null) return;
    const s = String(h).trim().toLowerCase();
    if (s === "stt") cols.stt = i;
    else if (s.includes("tên hàng") || s.includes("ten hang")) cols.name = i;
    else if (
      s.includes("quy cách") ||
      s.includes("quy cach") ||
      s.includes("kích thước") ||
      s.includes("kich thuoc")
    )
      cols.spec = i;
    else if (s === "đvt" || s.includes("đơn vị") || s === "dvt") cols.unit = i;
    else if (s.includes("ghi chú") || s.includes("ghi chu")) cols.note = i;
    else if (
      s.includes("đơn giá") ||
      s.includes("don gia") ||
      /^t\d/i.test(s) ||
      s.includes("may-") ||
      s.includes("/202") ||
      s.includes("giá")
    ) {
      cols.prices.push({ i, label: String(h).trim() });
    }
  });
  if (cols.name < 0 && cols.spec >= 0) {
    cols.name = cols.spec;
    cols.spec = -1;
  }
  return cols;
}

function latestPrice(row, priceCols) {
  for (let k = priceCols.length - 1; k >= 0; k--) {
    const p = parsePrice(row[priceCols[k].i]);
    if (p != null && p > 0) return { price: p, label: priceCols[k].label };
  }
  return null;
}

const skipSheets = new Set(["GIÁ MỚI NHẤT"]);
const wb = XLSX.readFile(xlsxPath);
const suppliersMap = new Map();
const categoriesMap = new Map();
const unitsMap = new Map();
const materials = [];
const priceHistory = [];
const now = new Date().toISOString();
const perSheet = {};
let skipped = 0;
/** Unique product-code prefixes per supplier (avoids PHO-0001 collision). */
const usedPrefixes = new Set();
const supplierPrefix = new Map();
const supplierMaterialCount = new Map();

function makeSupplierPrefix(name) {
  const cleaned =
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/gi, "d")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "") || "SUP";
  for (let len = 3; len <= Math.min(8, cleaned.length); len++) {
    const p = cleaned.slice(0, len);
    if (!usedPrefixes.has(p)) {
      usedPrefixes.add(p);
      return p;
    }
  }
  const base = cleaned.slice(0, 3) || "SUP";
  let i = 2;
  while (usedPrefixes.has(`${base}${i}`)) i++;
  const p = `${base}${i}`;
  usedPrefixes.add(p);
  return p;
}

for (const sheetName of wb.SheetNames) {
  if (skipSheets.has(sheetName.trim())) continue;
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], {
    header: 1,
    defval: null,
    raw: true,
  });
  if (!rows.length) continue;
  const hi = findHeaderRow(rows);
  if (hi < 0) {
    perSheet[sheetName] = { error: "no header" };
    continue;
  }
  const cols = mapColumns(rows[hi]);
  if (cols.name < 0) {
    perSheet[sheetName] = { error: "no name col" };
    continue;
  }

  const supplierName = sheetName.trim();
  if (!suppliersMap.has(supplierName)) {
    suppliersMap.set(supplierName, {
      id: uuid(),
      name: supplierName,
      createdAt: now,
      deletedAt: null,
    });
    supplierPrefix.set(supplierName, makeSupplierPrefix(supplierName));
    supplierMaterialCount.set(supplierName, 0);
  }
  const supplier = suppliersMap.get(supplierName);
  const prefix = supplierPrefix.get(supplierName);

  for (let r = hi + 1; r < rows.length; r++) {
    const row = rows[r];
    if (!row) continue;
    const name = cell(row, cols.name);
    if (!name || /^\d+$/.test(name)) {
      skipped++;
      continue;
    }
    const spec = cols.spec >= 0 ? cell(row, cols.spec) : null;
    const note = cols.note >= 0 ? cell(row, cols.note) : null;
    const unitName = normalizeUnit(
      cols.unit >= 0 ? cell(row, cols.unit) : null,
    );
    if (!unitsMap.has(unitName.toLowerCase())) {
      unitsMap.set(unitName.toLowerCase(), {
        id: uuid(),
        name: unitName,
        createdAt: now,
        deletedAt: null,
      });
    }
    const unit = unitsMap.get(unitName.toLowerCase());
    const catName = guessCategory(
      name + " " + (spec || "") + " " + (note || ""),
    );
    if (!categoriesMap.has(catName)) {
      const slug = catName
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      categoriesMap.set(catName, {
        id: uuid(),
        name: catName,
        slug,
        sortOrder: categoriesMap.size,
        createdAt: now,
        deletedAt: null,
      });
    }
    const category = categoriesMap.get(catName);
    const lp = latestPrice(row, cols.prices);
    if (!lp) {
      skipped++;
      continue;
    }

    const id = uuid();
    const n = supplierMaterialCount.get(supplierName) + 1;
    supplierMaterialCount.set(supplierName, n);
    const productCode = `${prefix}-${String(n).padStart(4, "0")}`;

    materials.push({
      id,
      name,
      productCode,
      specification: spec || note || null,
      note: note && spec ? note : null,
      categoryId: category.id,
      supplierId: supplier.id,
      unitId: unit.id,
      currentUnitPrice: lp.price,
      priceUpdatedAt: now,
      createdAt: now,
      deletedAt: null,
    });
    priceHistory.push({
      id: uuid(),
      materialId: id,
      unitPrice: lp.price,
      note: "Import từ Excel baogia.xlsx — cột " + lp.label,
      createdAt: now,
      updatedBy: null,
    });
  }
  perSheet[sheetName] = {
    materials: supplierMaterialCount.get(supplierName) ?? 0,
    prefix: supplierPrefix.get(supplierName),
    priceCols: cols.prices.map((p) => p.label),
  };
}

const seed = {
  version: 1,
  source: xlsxPath,
  importedAt: now,
  categories: [...categoriesMap.values()],
  suppliers: [...suppliersMap.values()],
  units: [...unitsMap.values()],
  materials,
  priceHistory,
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(seed, null, 2), "utf8");

const exportResult = spawnSync(
  process.execPath,
  [path.join(root, "scripts/export-seed-sql.mjs"), outPath],
  { stdio: "inherit", cwd: root },
);
if (exportResult.status !== 0) {
  process.exit(exportResult.status ?? 1);
}

console.log(
  JSON.stringify(
    {
      cachePath: outPath,
      seedSql: path.join(root, "supabase/seed.sql"),
      totalMaterials: materials.length,
      suppliers: suppliersMap.size,
      categories: categoriesMap.size,
      units: unitsMap.size,
      skipped,
      perSheet,
    },
    null,
    2,
  ),
);
