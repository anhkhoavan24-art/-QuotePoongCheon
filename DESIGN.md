# QuotePoongCheon — Design Document  
## Ứng dụng web báo giá vật tư / Company Materials Quotation Web App

> **Implementation status — 2026-07-21:** Tài liệu này lưu lại thiết kế và quyết định ban đầu. Trạng thái sản phẩm hiện hành được mô tả trong [`README.md`](./README.md) và [`docs/FEATURES.md`](./docs/FEATURES.md). Mã nguồn hiện dùng Supabase trực tiếp qua repository layer, React Router 7, React 19, pagination client-side và lazy-loading theo route; các đề xuất LocalAdapter, TanStack Query, React Hook Form/Zod và `VITE_DATA_SOURCE` bên dưới không được triển khai.

| Field | Value |
|--------|--------|
| **Document** | QuotePoongCheon Technical Design |
| **Author** | _(TBD)_ |
| **Date** | 2026-07-21 |
| **Status** | Implemented; retained as architecture history |
| **Repo** | https://github.com/anhkhoavan24-art/-QuotePoongCheon.git |
| **Local path** | `D:\-QuotePoongCheon` |
| **Stack** | React 19 + Vite 8 + Tailwind CSS 4 + shadcn/ui Base UI |
| **Language (UI)** | Tiếng Việt (primary); strings centralized in `src/lib/copy.ts` |
| **Node** | **20 LTS** (pin in README + `.nvmrc`) |

---

## Overview

**QuotePoongCheon** là ứng dụng web nội bộ giúp nhân viên công ty tra cứu nhanh **báo giá vật tư / hàng hóa**: tên vật tư, quy cách, mã hàng, đơn vị tính, đơn giá, nhà cung cấp, danh mục — với giao diện **đơn giản, thân thiện, dễ gần**.

Hệ thống phục vụ hai nhóm:

1. **Nhân viên (viewer / anonymous)**: tìm kiếm, lọc, sắp xếp, xem danh sách vật tư và giá hiện hành **không cần đăng nhập** (mặc định MVP).
2. **Admin**: cập nhật giá, thêm vật tư mới, quản lý danh mục / nhà cung cấp / đơn vị tính; xem lịch sử giá.

Đây là dự án **greenfield** (local clone hiện chỉ có `.git`, chưa có working-tree source). Thiết kế chọn đường **MVP lean** triển khai nhanh, kiến trúc **tách lớp** (repository adapters) để mở rộng multi-user, auth, cloud, audit giá.

**Giải pháp đề xuất (MVP → Production):**

- **Frontend**: React 18+ + **Vite** + TypeScript + Tailwind CSS + **shadcn/ui**
- **Routing**: `react-router-dom` v6+
- **Forms**: `react-hook-form` + `zod`
- **Data fetching**: TanStack Query (React Query)
- **UI copy**: `src/lib/copy.ts` (tiếng Việt centralized; không i18n framework)
- **Backend MVP**: **Supabase** (Postgres + Auth + Row Level Security)
- **Fallback offline/demo**: local JSON seed + `localStorage` adapter (dev/demo only)
- **Deploy**: Vercel (frontend SPA rewrites) + Supabase cloud
- **Cost MVP**: ≈ **$0** (Vercel Hobby + Supabase Free) cho đến khi vượt free-tier limits

---

## Background & Motivation

### Hiện trạng

- Repo GitHub declared empty; local path verified greenfield (chỉ `.git`).
- Remote GitHub contents / Supabase org / Vercel project: **chưa verify** từ môi trường design — confirm access trước PR7 (xem Open Questions / Pre-flight).
- Công ty cần trang web nội bộ **tra cứu báo giá vật tư**, thay spreadsheet rời rạc.
- UI: đơn giản, dễ dùng; chưa chắc có backend sẵn → **MVP thực dụng**.

### Pain points

| Pain point | Tác động |
|------------|----------|
| Giá rải rác nhiều file Excel | Khó tìm, dễ outdated |
| Không có timestamp cập nhật giá | Không biết giá còn đúng không |
| Không có search/filter chuẩn | Tốn thời gian tra cứu |
| Ai cũng sửa file chung | Không kiểm soát quyền chỉnh sửa |
| Không có danh mục / NCC thống nhất | Dữ liệu không đồng nhất |

### Mục tiêu kinh doanh

- Giảm thời gian tra cứu báo giá xuống **vài giây**.
- Admin tự cập nhật giá / thêm hàng không cần dev.
- Nền tảng mở rộng: multi-admin, lịch sử giá (admin UI), export Excel (phase-2), mobile-friendly.

---

## Goals & Non-Goals

### Goals (MVP)

1. Giao diện tiếng Việt (copy centralized), thân thiện: search bar, categories, supplier list, sort/filter.
2. Hiển thị card/row vật tư: tên, đơn vị tính, đơn giá, timestamp cập nhật giá (`Asia/Ho_Chi_Minh`, `dd/MM/yyyy HH:mm`).
3. Top-left: **tổng số vật tư** + **tổng số nhà cung cấp** (toàn hệ thống, không theo filter).
4. Admin CRUD: vật tư, cập nhật giá (atomic + history), danh mục / NCC / đơn vị tính.
5. Auth: catalog **public read**; chỉ **admin** được write; history **admin-only**.
6. Seed data mẫu (UUID) + LocalAdapter để demo ngay sau clone.
7. Deploy cloud effort thấp (Vercel + Supabase), CI typecheck/lint/build.

### Accepted MVP constraints (confirmed defaults — pending PO override)

Các mặc định sau **được chấp nhận trong design** để implementation không blocked. PO có thể override sau; ghi trong Open Questions.

| # | Topic | MVP default |
|---|--------|-------------|
| 1 | **Multi-supplier / multi-price** | **Single supplier per material**: `1 material → 1 supplier_id → 1 current_unit_price`. Không `material_offers` trong MVP. Phase-2 sketch §3.5. |
| 2 | **Public read** | Catalog đọc **không login** trên corporate URL. `VITE_REQUIRE_LOGIN=false`. Write = admin auth. |
| 3 | **Price history UI** | **Admin-only** (dashboard + material detail admin). Viewer chỉ thấy `price_updated_at` trên card. |
| 4 | **Excel import/export** | **Out of MVP**. Optional PR9+ / phase-2. |
| 5 | **Timezone** | Display `Asia/Ho_Chi_Minh`, format `dd/MM/yyyy HH:mm`. |
| 6 | **Auth gate matrix** | Local adapter admin chỉ khi `import.meta.env.DEV` **hoặc** `VITE_ENABLE_ADMIN=true`. Production Supabase: **bỏ qua** `VITE_ENABLE_ADMIN` cho authorization — chỉ `profiles.role` + RLS. |

### Non-Goals (MVP)

- E-commerce / giỏ hàng / checkout.
- ERP/accounting integration.
- Multi-currency / multi-branch.
- Multi-supplier offers per material (phase-2).
- Mobile native app (responsive web đủ).
- Real-time collaborative editing / optimistic concurrency (LWW đủ MVP).
- OCR hóa đơn.
- Full i18n framework (UI cố định VI qua `copy.ts`).
- Excel/CSV import-export (optional later).
- Viewer-facing price history table/sparkline.

---

## Key Decisions

| # | Quyết định | Lựa chọn | Rationale ngắn |
|---|------------|----------|----------------|
| 1 | Bundler / framework | **Vite + React SPA** (không Next.js) | Catalog nội bộ client-side; Vite + shadcn nhanh; SSR/SEO không ưu tiên |
| 2 | Language | **TypeScript** strict | An toàn domain giá / forms |
| 3 | UI kit | **Tailwind + shadcn/ui** | Đúng yêu cầu PO |
| 4 | Backend MVP | **Supabase** (Postgres + Auth + RLS) | Không tự host API; free tier; SQL quan hệ |
| 5 | Data access | **Repository pattern** (`src/lib/data/*`) | Đổi local → Supabase không rewrite UI |
| 6 | Price model | `current_unit_price` trên material + bảng `price_history` | Đọc nhanh; audit khi đổi giá |
| 6b | **Multi-supplier** | **Single supplier/price per material (MVP accepted)** | Tránh rewrite ER; phase-2 `material_offers` |
| 7 | Auth | Supabase email/password; `admin` \| `viewer` | RLS + role check |
| 7b | **Access mode** | **`VITE_REQUIRE_LOGIN=false`** (public catalog read) | Staff tra cứu không friction; corporate URL |
| 8 | Search MVP | Client full-load + substring OR; no ranking | Dataset &lt; ~5k |
| 9 | Deploy | **Vercel** + Supabase | Zero-ops |
| 10 | Locale / money / TZ | `vi-VN`, VND, **`Asia/Ho_Chi_Minh`**, `dd/MM/yyyy HH:mm` | Chuẩn VN |
| 11 | ID strategy | **UUID** mọi môi trường (seed local dùng UUID strings) | Portable; không conflict khi migrate |
| 12 | Soft delete | `deleted_at` trên **materials, categories, suppliers, units** | Ẩn mà không mất history / refs |
| 13 | Router | **`react-router-dom`** | SPA routes `/`, `/login`, `/admin/**` |
| 14 | Forms | **RHF + zod** | Validation admin + max-length |
| 15 | Query cache | **TanStack Query** | `invalidateQueries` sau mutation |
| 16 | UI strings | **`src/lib/copy.ts`** (VI only) | Tránh mixed VI/EN; shadcn overrides VI |
| 17 | Price update path | **RPC-only** `update_material_price` + **DB trigger** chặn đổi giá ngoài RPC | UI convention không đủ; enforce invariant audit |
| 18 | Create material | **RPC-only** `create_material` (material + initial history 1 txn) | Cùng rigor với price update; LocalAdapter 1 write |
| 19 | Concurrent edits | **Last-write-wins (LWW)** MVP | &lt; 50 users; optional `updated_at` later |
| 20 | Admin UI gate (local) | DEV hoặc `VITE_ENABLE_ADMIN`; **ignored for authz on Supabase** | Tránh ship bypass giả |
| 21 | `product_code` uniqueness | **Case-insensitive** partial unique on `lower(product_code)` | Tránh `OT-1` / `ot-1` trùng logic kho |
| 22 | Soft-delete admin list | Admin lists **active only**; **no undelete** MVP | Tránh scope restore không có PO ask |

---

## Proposed Design

### 1. High-level architecture

```mermaid
flowchart TB
  subgraph Client["Browser — React SPA (Vite)"]
    UI["Pages + shadcn/ui + copy.ts"]
    Hooks["TanStack Query hooks"]
    Repo["Repository interfaces"]
    UI --> Hooks --> Repo
  end

  subgraph Adapters["Storage adapters"]
    Local["LocalAdapter\n(localStorage + seed JSON)"]
    Supa["SupabaseAdapter\n(Postgres + Auth + RLS + RPC)"]
  end

  Repo --> Local
  Repo --> Supa

  subgraph Cloud["Production"]
    SB[(Supabase Postgres)]
    Auth[Supabase Auth]
    Vercel[Vercel CDN / SPA]
  end

  Supa --> SB
  Supa --> Auth
  Vercel --> UI
```

**Nguyên tắc:** UI chỉ phụ thuộc `MaterialsRepository`, `SuppliersRepository`, `CategoriesRepository`, `UnitsRepository`, `AuthService`. Concrete adapter: `VITE_DATA_SOURCE=local|supabase`.

**Client never holds service role key** — chỉ `VITE_SUPABASE_ANON_KEY`.

### 2. Information architecture & page layout

#### 2.1 Sitemap

```mermaid
flowchart LR
  Home["/ — Catalog tra cứu"]
  Login["/login"]
  Admin["/admin — Dashboard"]
  AdminMats["/admin/materials"]
  AdminHist["/admin/materials/:id/history"]
  AdminSup["/admin/suppliers"]
  AdminCat["/admin/categories"]
  AdminUnits["/admin/units"]

  Home --> Login
  Login --> Admin
  Admin --> AdminMats
  AdminMats --> AdminHist
  Admin --> AdminSup
  Admin --> AdminCat
  Admin --> AdminUnits
```

| Route | Ai dùng | Mô tả |
|-------|---------|--------|
| `/` | Public (anon) + staff | Catalog: search, filter, list |
| `/login` | Admin (và viewer nếu bật require login) | Đăng nhập |
| `/admin` | Admin | Dashboard: counts + links + **10 thay đổi giá gần nhất** |
| `/admin/materials` | Admin | CRUD vật tư + cập nhật giá |
| `/admin/materials/:id/history` | Admin | Bảng `price_history` (admin-only) |
| `/admin/suppliers` | Admin | CRUD NCC |
| `/admin/categories` | Admin | CRUD danh mục |
| `/admin/units` | Admin | CRUD ĐVT |

#### 2.2 Wireframe — Catalog (`/`)

```
┌──────────────────────────────────────────────────────────────────────┐
│ [Logo QuotePoongCheon]     🔍 Tìm kiếm vật tư, mã hàng, NCC...       │
│                                                                      │
│ 📦 1.284 vật tư    🏭 36 nhà cung cấp          [Đăng nhập] / Admin  │
├────────────┬─────────────────────────────────────────────────────────┤
│ DANH MỤC   │  Sắp xếp: [Tên A→Z ▾] [Giá thấp→cao] [Giá cao→thấp]    │
│            │           [Theo NCC]                                     │
│ ○ Tất cả   │─────────────────────────────────────────────────────────│
│ ○ Thép     │  ┌──────────────────────────────────────────────────┐  │
│ ○ Ống      │  │ Tên: Ống thép mạ kẽm D34                          │  │
│ ○ Điện     │  │ Mã: OT-GK-D34     NCC: Thép Việt                 │  │
│ ○ ...      │  │ ĐVT: cây          Đơn giá: 185.000 ₫             │  │
│            │  │                   Cập nhật: 02/07/2026 14:30     │  │
│ NHÀ CC     │  └──────────────────────────────────────────────────┘  │
│ ○ Tất cả   │  ...                                                    │
│ ○ NCC A    │                                                         │
│ ○ NCC B    │                                                         │
└────────────┴─────────────────────────────────────────────────────────┘
```

**Layout notes:**

- **Top bar**: logo + search + auth.
- **Stats**: system-wide counts (không theo filter). Optional: _"Đang hiển thị X / Y"_.
- **Supplier filter — một control duy nhất**: sidebar list trên **desktop**; `Select` trong filter Sheet trên **mobile**. **Không** vừa sidebar vừa dropdown cùng lúc (tránh confuse).
- **Category filter**: sidebar desktop; cùng Sheet mobile.
- **List performance**: MVP full render; nếu ≥ ~1–2k cards, phase-1.5: `content-visibility: auto` hoặc `@tanstack/react-virtual`.
- Tone: spacing thoáng, primary trung tính công nghiệp.

#### 2.3 Wireframe — Admin cập nhật giá

```
Dialog: Cập nhật giá — "Ống thép mạ kẽm D34"
┌─────────────────────────────────────┐
│ Giá hiện tại: 185.000 ₫             │
│ Giá mới:     [____________] ₫       │
│ Ghi chú:     [____________] (max 500)│
│ [Hủy]              [Lưu giá mới]    │
└─────────────────────────────────────┘
→ Supabase: rpc('update_material_price') ONLY
→ Local: atomic updatePrice() single write
→ invalidateQueries(['materials'], ['counts'], ['price-history', id])
```

#### 2.4 Admin dashboard (`/admin`)

| Widget | Nội dung |
|--------|----------|
| Counts | Số vật tư active, NCC, danh mục, đơn vị |
| Nav cards | Links tới materials / suppliers / categories / units |
| Recent changes | **Last 10** `price_history` rows (material name, old implied via history, new price, time, admin email if available) |
| Dev-only | Nút "Export JSON snapshot" / "Reset seed" khi `import.meta.env.DEV` |

#### 2.5 Soft-delete UX

- Soft-delete material/category/supplier/unit: **Dialog xác nhận** (_"Bạn có chắc muốn ẩn …?"_).
- Không hard-delete từ UI MVP.

### 3. Data model

#### 3.0 MVP constraint: single supplier per material

**Accepted:** mỗi `materials` row có đúng một `supplier_id` và một `current_unit_price`.  
Nếu cùng loại hàng có nhiều NCC với giá khác → **tạo nhiều material rows** (product codes khác nhau) trong MVP, hoặc chờ phase-2 `material_offers`.

#### 3.1 ER diagram

```mermaid
erDiagram
  auth_users ||--|| profiles : "id FK cascade"
  categories ||--o{ materials : has
  suppliers ||--o{ materials : supplies
  units ||--o{ materials : measures
  materials ||--o{ price_history : tracks
  profiles ||--o{ price_history : "updated_by"

  categories {
    uuid id PK
    text name
    text slug
    int sort_order
    timestamptz created_at
    timestamptz deleted_at
  }

  suppliers {
    uuid id PK
    text name
    text code
    text phone
    text note
    timestamptz created_at
    timestamptz deleted_at
  }

  units {
    uuid id PK
    text name
    text symbol
    timestamptz created_at
    timestamptz deleted_at
  }

  materials {
    uuid id PK
    text name
    text product_code
    text specification
    uuid category_id FK
    uuid supplier_id FK
    uuid unit_id FK
    numeric current_unit_price
    text currency
    timestamptz price_updated_at
    text note
    timestamptz created_at
    timestamptz updated_at
    timestamptz deleted_at
  }

  price_history {
    uuid id PK
    uuid material_id FK
    numeric unit_price
    text currency
    text note
    uuid updated_by FK
    timestamptz effective_at
  }

  profiles {
    uuid id PK
    text email
    text display_name
    text role
    timestamptz created_at
  }
```

**FK rules (`materials` → taxonomy):**

```sql
category_id  REFERENCES categories(id) ON DELETE RESTRICT
supplier_id  REFERENCES suppliers(id)  ON DELETE RESTRICT
unit_id      REFERENCES units(id)      ON DELETE RESTRICT
material_id  REFERENCES materials(id)  ON DELETE RESTRICT  -- price_history
profiles.id  REFERENCES auth.users(id) ON DELETE CASCADE
price_history.updated_by REFERENCES profiles(id) ON DELETE SET NULL
```

#### 3.2 Field notes

| Entity | Field | Ghi chú |
|--------|-------|---------|
| `materials.name` | Tên | Bắt buộc; max **200** |
| `materials.product_code` | Mã hàng | Bắt buộc; non-empty trim; **unique among active, case-insensitive** (`lower(product_code)`); max **64** |
| `materials.specification` | Quy cách | max **500** |
| `materials.note` | Ghi chú | max **500** |
| `materials.current_unit_price` | Đơn giá | `numeric(18,2)` ≥ 0; **chỉ đổi qua RPC** (BEFORE UPDATE trigger) |
| `materials.price_updated_at` | Timestamp giá | TZ display `Asia/Ho_Chi_Minh`; cùng invariant RPC |
| `units` | + `deleted_at` | Soft-delete đồng bộ categories/suppliers |
| `profiles.role` | `admin` \| `viewer` | `CHECK`; default `viewer` via trigger |
| `price_history.note` | | max **500** |

Empty `product_code` **không hợp lệ** (zod `min(1)` + DB `check (length(trim(product_code)) > 0)`).

**`product_code` normalization (MVP):**

- Zod: `trim()` only; preserve casing as entered.
- Uniqueness: **case-insensitive** via partial unique index on `lower(product_code)` (KD #21).
- Không ép `toUpperCase()` (tránh đổi mã hiển thị); adapter map `23505` → `ConflictError`.

#### 3.3 Indexes & uniqueness (MVP migration)

**Không** tạo `pg_trgm` indexes trong MVP (cần extension; chỉ khi server-side search phase).

```sql
-- Partial unique: active product codes, CASE-INSENSITIVE
CREATE UNIQUE INDEX uq_materials_product_code_active_ci
  ON materials (lower(product_code))
  WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX uq_categories_name_active
  ON categories (name)
  WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX uq_categories_slug_active
  ON categories (slug)
  WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX uq_suppliers_name_active
  ON suppliers (name)
  WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX uq_units_name_active
  ON units (name)
  WHERE deleted_at IS NULL;

CREATE INDEX idx_materials_product_code ON materials (product_code);
CREATE INDEX idx_materials_supplier ON materials (supplier_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_materials_category ON materials (category_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_materials_price ON materials (current_unit_price) WHERE deleted_at IS NULL;
CREATE INDEX idx_price_history_material ON price_history (material_id, effective_at DESC);
CREATE INDEX idx_price_history_effective ON price_history (effective_at DESC);
```

**Phase server-search (later migration):**

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_materials_name_trgm ON materials USING gin (name gin_trgm_ops);
```

#### 3.4 TypeScript domain types

```typescript
// src/types/domain.ts

export type UserRole = "admin" | "viewer";

export interface Category {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  deletedAt?: string | null;
}

export interface Supplier {
  id: string;
  name: string;
  code?: string | null;
  phone?: string | null;
  note?: string | null;
  deletedAt?: string | null;
}

export interface Unit {
  id: string;
  name: string;
  symbol?: string | null;
  deletedAt?: string | null;
}

export interface Material {
  id: string;
  name: string;
  productCode: string;
  specification: string;
  categoryId: string;
  supplierId: string;
  unitId: string;
  currentUnitPrice: number;
  currency: "VND";
  priceUpdatedAt: string; // ISO
  note?: string | null;
  updatedAt?: string;
  deletedAt?: string | null;
  category?: Category;
  supplier?: Supplier;
  unit?: Unit;
}

export interface PriceHistoryEntry {
  id: string;
  materialId: string;
  unitPrice: number;
  currency: "VND";
  note?: string | null;
  updatedBy?: string | null;
  effectiveAt: string;
}

export interface Profile {
  id: string;
  email: string;
  displayName?: string | null;
  role: UserRole;
}

export type SortKey =
  | "name_asc"
  | "price_asc"
  | "price_desc"
  | "supplier_asc";

export interface MaterialFilters {
  query: string;
  categoryId?: string | null;
  supplierId?: string | null;
  sort: SortKey;
}
```

#### 3.5 Phase-2 migration sketch — multi-supplier (`material_offers`)

Khi PO yêu cầu nhiều NCC/giá cho cùng vật tư:

```sql
CREATE TABLE material_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id uuid NOT NULL REFERENCES materials(id) ON DELETE RESTRICT,
  supplier_id uuid NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
  unit_price numeric(18,2) NOT NULL CHECK (unit_price >= 0),
  currency text NOT NULL DEFAULT 'VND',
  is_primary boolean NOT NULL DEFAULT false,
  price_updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (material_id, supplier_id) -- refine with partial unique if soft-delete
);

-- Migrate: one offer per existing material from materials.supplier_id + current_unit_price
-- Catalog card: show primary offer price; filter by offer.supplier_id
-- price_history: add offer_id nullable FK; backfill from material-level history
-- Eventually deprecate materials.supplier_id / current_unit_price (or keep as denormalized primary cache)
```

**App impact phase-2:** MaterialCard, admin forms, filters, stats semantics, repository methods — **không làm trong MVP**.

### 4. Search / filter / sort behavior

#### 4.1 Search bar

Placeholder (from `copy.ts`): _"Tìm theo tên vật tư, quy cách, mã hàng, nhà cung cấp..."_.

**MVP matching:** case-insensitive **substring OR** across fields below — **không ranking**, weight table chỉ reference tương lai.

| Field | MVP |
|-------|-----|
| `product_code` | substring |
| `name` | substring |
| `specification` | substring |
| `supplier.name` | substring |
| `category.name` | substring |

```typescript
// src/lib/search.ts
function normalize(s: string) {
  return s.trim().toLowerCase();
}

function matchesMaterial(m: Material, q: string): boolean {
  if (!q) return true;
  const n = normalize(q);
  return [
    m.name,
    m.productCode,
    m.specification,
    m.supplier?.name ?? "",
    m.category?.name ?? "",
  ].some((f) => normalize(f).includes(n));
}
```

**Debounce:** 200–300ms.

**Phase-2 accent-insensitive:** `String.normalize('NFD')` **không** tách được `đ`/`Đ`. Cần map tường minh:

```typescript
function stripViet(s: string): string {
  return s
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}
```

#### 4.2 Filters

| Control | Behavior |
|---------|----------|
| Category | Single-select; `null` = Tất cả; desktop sidebar only |
| Supplier | Single-select; `null` = Tất cả; **sidebar desktop / Select mobile** (one control) |
| Combine | AND: category ∧ supplier ∧ query |

#### 4.3 Sort

| UI label (VI) | `SortKey` | Comparator |
|---------------|-----------|------------|
| Tên A → Z | `name_asc` | `localeCompare('vi')` |
| Giá thấp → cao | `price_asc` | price asc |
| Giá cao → thấp | `price_desc` | price desc |
| Theo nhà cung cấp | `supplier_asc` | supplier.name rồi name |

Default: `name_asc`.

#### 4.4 Stats

- System-wide active counts only.
- Optional filtered subtitle.

#### 4.5 Empty & loading

- Skeleton cards.
- Empty search / empty DB CTAs from `copy.ts`.

#### 4.6 Server-side list path (future)

Repository exposes optional filtered list for scale-out (MVP client vẫn dùng `listWithRelations` + local filter):

```typescript
list(filters?: MaterialFilters): Promise<Material[]>;
// Supabase later: .ilike + .eq category/supplier + .order + range pagination
```

Flip criteria (guideline): &gt; ~3–5k rows **or** payload &gt; ~1.5MB **or** low-end clients lag — implement server `list(filters)` + pagination.

### 5. CRUD & price-update flows

#### 5.1 Sequence — Staff tra cứu

```mermaid
sequenceDiagram
  participant U as Staff
  participant UI as CatalogPage
  participant RQ as React Query
  participant R as MaterialsRepository
  participant DB as Supabase/Local

  U->>UI: Mở /
  UI->>RQ: useMaterials queryKey materials
  RQ->>R: listWithRelations()
  R->>DB: SELECT active + relations
  DB-->>R: rows
  R-->>UI: Material[]
  U->>UI: search / filter
  UI->>UI: matchesMaterial + sortMaterials
  UI-->>U: cards
```

#### 5.2 Sequence — Admin cập nhật giá (**RPC-only** trên Supabase)

```mermaid
sequenceDiagram
  participant A as Admin
  participant UI as UpdatePriceDialog
  participant Auth as AuthService
  participant R as MaterialsRepository
  participant DB as Postgres RPC

  A->>UI: Mở cập nhật giá
  UI->>Auth: requireRole admin
  Auth-->>UI: ok
  A->>UI: giá mới + note
  UI->>R: updatePrice(id, price, note)
  Note over R,DB: SupabaseAdapter: single rpc update_material_price
  Note over R,DB: LocalAdapter: atomic read-modify-write one localStorage set
  R->>DB: update_material_price(...)
  DB-->>R: materials row
  R-->>UI: Material
  UI->>UI: invalidateQueries materials counts price-history
  UI-->>A: Toast thành công / lỗi
```

**Cấm:** hai lời gọi client rời (`insert history` + `update material`) trên Supabase — không atomic qua PostgREST.

#### 5.3 Admin operations & delete rules

| Action | Validation / rule |
|--------|-------------------|
| Create material | Supabase: **`rpc('create_material')` only** — name, productCode, category, supplier, unit, price ≥ 0; taxonomy **active**; initial `price_history` trong cùng txn. Local: **một** `localStorage` write (material + history) |
| Update meta | name/spec/code/category/supplier/unit only — **không** gửi `current_unit_price` / `price_updated_at` từ client table UPDATE; max lengths |
| Update price | price ≥ 0; Supabase **`update_material_price` RPC only** (trigger chặn direct price column change); Local atomic |
| Soft-delete material | confirm dialog; set `deleted_at` (meta path / direct UPDATE `deleted_at` allowed) |
| Soft-delete category/supplier/unit | **RESTRICT** nếu còn material **active** reference → throw `ConflictError` / `ReferentialError` với message VI; nếu không ref → soft-delete |
| Unique violations | Postgres `23505` → map `ConflictError` (kể cả `product_code` CI) |
| Admin list materials | **Active only** (`deleted_at IS NULL`) — cùng filter catalog. **No undelete / restore UI in MVP**. Phase-2 optional “show hidden” + restore |

**Cấm (Supabase client):**

1. Hai REST calls rời để create (insert material + insert history).
2. `UPDATE materials SET current_unit_price = …` trực tiếp — bị **BEFORE UPDATE trigger** reject trừ khi session flag RPC.

#### 5.4 Full repository interfaces

```typescript
// src/lib/data/types.ts
import type {
  Category, Supplier, Unit, Material, PriceHistoryEntry,
  Profile, UserRole, MaterialFilters,
} from "@/types/domain";

export class ConflictError extends Error {
  constructor(message: string, public code: "unique" | "referential" = "unique") {
    super(message);
    this.name = "ConflictError";
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

export interface CreateMaterialInput {
  name: string;
  productCode: string;
  specification: string;
  categoryId: string;
  supplierId: string;
  unitId: string;
  currentUnitPrice: number;
  note?: string;
}

export type UpdateMaterialInput = Partial<
  Omit<CreateMaterialInput, "currentUnitPrice">
>;

export interface MaterialsRepository {
  /**
   * Full catalog hydrate (MVP primary).
   * Always active-only (`deleted_at IS NULL`) for both catalog and AdminMaterialsPage.
   * No undelete in MVP.
   */
  listWithRelations(): Promise<Material[]>;
  /** Future server-side filter; LocalAdapter may filter in-memory. Active-only. */
  list(filters?: MaterialFilters): Promise<Material[]>;
  getById(id: string): Promise<Material | null>;
  /**
   * Supabase: rpc('create_material') only.
   * Local: single atomic write material + initial priceHistory.
   * Map unique_violation 23505 → ConflictError.
   */
  create(input: CreateMaterialInput): Promise<Material>;
  /** Meta only — never currentUnitPrice / priceUpdatedAt. */
  update(id: string, input: UpdateMaterialInput): Promise<Material>;
  /** Supabase: rpc('update_material_price') only. Local: atomic. */
  updatePrice(id: string, unitPrice: number, note?: string): Promise<Material>;
  softDelete(id: string): Promise<void>;
  counts(): Promise<{ materials: number; suppliers: number }>;
  /** Admin-only consumers; RLS enforces. */
  listPriceHistory(materialId: string): Promise<PriceHistoryEntry[]>;
  listRecentPriceChanges(limit?: number): Promise<Array<PriceHistoryEntry & { materialName?: string }>>;
}

export interface CategoriesRepository {
  listActive(): Promise<Category[]>;
  create(input: { name: string; slug: string; sortOrder?: number }): Promise<Category>;
  update(id: string, input: Partial<{ name: string; slug: string; sortOrder: number }>): Promise<Category>;
  softDelete(id: string): Promise<void>; // throws ConflictError if materials reference
}

export interface SuppliersRepository {
  listActive(): Promise<Supplier[]>;
  create(input: { name: string; code?: string; phone?: string; note?: string }): Promise<Supplier>;
  update(id: string, input: Partial<{ name: string; code: string; phone: string; note: string }>): Promise<Supplier>;
  softDelete(id: string): Promise<void>;
}

export interface UnitsRepository {
  listActive(): Promise<Unit[]>;
  create(input: { name: string; symbol?: string }): Promise<Unit>;
  update(id: string, input: Partial<{ name: string; symbol: string }>): Promise<Unit>;
  softDelete(id: string): Promise<void>;
}

export interface AuthService {
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  getSession(): Promise<{ userId: string } | null>;
  getProfile(): Promise<Profile | null>;
  requireRole(role: UserRole): Promise<Profile>; // throws AuthError
  /** Local: DEV / VITE_ENABLE_ADMIN mock. Supabase: always false influence — real profile only. */
  canAccessAdminUi(): Promise<boolean>;
}

export interface Repositories {
  materials: MaterialsRepository;
  categories: CategoriesRepository;
  suppliers: SuppliersRepository;
  units: UnitsRepository;
  auth: AuthService;
}
```

#### 5.5 Cache invalidation (TanStack Query)

| Mutation | Invalidate |
|----------|------------|
| create/update/softDelete material | `['materials']`, `['counts']` |
| updatePrice | `['materials']`, `['counts']`, `['price-history', materialId]`, `['recent-price-changes']` |
| taxonomy CRUD | corresponding key + `['materials']` if names shown on cards |

**Concurrency:** LWW — không so `updated_at` trong MVP. Hai admin sửa cùng lúc: bản ghi sau thắng; history vẫn append cả hai (nếu cả hai price updates).

#### 5.6 Zod max-lengths (validation)

```typescript
// src/lib/validations.ts (sketch)
name: z.string().trim().min(1).max(200),
// trim only; uniqueness is case-insensitive in DB (lower)
productCode: z.string().trim().min(1).max(64),
specification: z.string().trim().max(500),
note: z.string().trim().max(500).optional(),
unitPrice: z.number().finite().min(0),
// UpdateMaterialInput schema MUST omit currentUnitPrice / priceUpdatedAt
```

### 6. Storage options — MVP vs Production

| Option | Pros | Cons | Recommendation |
|--------|------|------|----------------|
| **localStorage + JSON seed** | Zero backend; demo | Không multi-user; mất data | **Dev/demo only** |
| **SQLite** | SQL | Không fit pure SPA host | No |
| **Firebase** | Auth + hosting | Quan hệ/history kém | Secondary |
| **Supabase** | Postgres + Auth + RLS | Cloud dependency | **Primary** |
| **Custom API** | Control | Ops cost | Phase 2+ |
| **Airtable / Notion** | PO-friendly UI | Weak relational integrity, no real RLS, vendor query limits | **Reject** for pricing source of truth |
| **Google Sheet + Apps Script** | Quen tay | Quotas, schema lỏng, security kém | **Reject** production; optional import source later |
| **SharePoint list** (Microsoft-centric) | SSO corp | Poor relational model, custom API friction | **Reject** as primary DB |

**Cost / ops (MVP):**

| Item | Est. |
|------|------|
| Vercel Hobby | $0 |
| Supabase Free | $0 (watch DB size, egress) |
| Custom domain | optional |
| Trigger paid | khi &gt; free limits hoặc cần PITR backup tier |

**Giai đoạn:** Local demo → Supabase production → optional custom API. Timeline thực tế **~3–4 tuần calendar** (1 dev + PO loops), không phải 0–2 tuần gấp.

Env:

```env
VITE_DATA_SOURCE=local|supabase
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_REQUIRE_LOGIN=false
VITE_ENABLE_ADMIN=false
```

### 7. Auth model & RLS

#### 7.1 Access diagram

```mermaid
flowchart TD
  Anon[Anonymous] -->|SELECT catalog taxonomy| R[Read tables]
  Viewer[role=viewer] -->|SELECT catalog taxonomy| R
  Admin[role=admin] -->|SELECT all incl history| R
  Admin -->|INSERT UPDATE soft-delete| W[Write]
  Admin -->|EXECUTE update_material_price| W
  Viewer -->|write| X[Denied RLS]
  Anon -->|write| X
  Viewer -->|SELECT price_history| X2[Denied — admin only]
```

#### 7.2 Auth gate matrix

| `VITE_DATA_SOURCE` | Condition | Catalog read | `/admin/**` UI | Writes authorized by |
|--------------------|-----------|--------------|----------------|----------------------|
| `local` | `import.meta.env.DEV === true` | Yes | Yes (mock admin) | LocalAdapter (no RLS) |
| `local` | production build + `VITE_ENABLE_ADMIN=true` | Yes | Yes (explicit demo only; **discourage**) | LocalAdapter |
| `local` | production + flag false | Yes | **Blocked** | n/a |
| `supabase` | any | Yes if `REQUIRE_LOGIN=false`; else need session | Session + `role=admin` | **RLS + RPC only** — `VITE_ENABLE_ADMIN` **ignored** for authorization |
| `supabase` | `VITE_REQUIRE_LOGIN=true` | Must sign in (viewer or admin) | admin only | RLS |

**Production checklist:** `VITE_DATA_SOURCE=supabase`, `VITE_ENABLE_ADMIN=false` (or unset), public signup **disabled**, first admin promoted via SQL.

#### 7.3 Profiles linkage & bootstrap

```sql
-- profiles
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  display_name text,
  role text NOT NULL DEFAULT 'viewer'
    CHECK (role IN ('admin', 'viewer')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    'viewer'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

**Bootstrap first admin:**

1. Disable public sign-up (Dashboard → Auth).
2. Create user (invite or dashboard).
3. `UPDATE profiles SET role = 'admin' WHERE email = 'admin@company.com';`
4. Document password reset: Supabase Auth “Forgot password” / dashboard reset.

#### 7.4 RLS policies (concrete) — Appendix style for PR6

Helper:

```sql
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
```

#### 7.4.0 Table privileges (GRANT) — bắt buộc trong PR6

RLS policies alone are insufficient: roles need table privileges. Init migration **must** include:

```sql
-- Read catalog (Mode A)
GRANT SELECT ON TABLE
  public.materials,
  public.categories,
  public.suppliers,
  public.units
TO anon, authenticated;

-- Taxonomy: full admin CRUD via PostgREST
GRANT INSERT, UPDATE, DELETE ON TABLE
  public.categories,
  public.suppliers,
  public.units
TO authenticated;

-- materials: NO INSERT privilege for clients — create only via create_material RPC
-- (prevents REST insert without price_history). Meta + soft-delete use UPDATE.
GRANT UPDATE, DELETE ON TABLE public.materials TO authenticated;
-- Price columns on UPDATE still protected by trigger §7.5.1

-- price_history: no anon; admin SELECT for UI; inserts ONLY via SECURITY DEFINER RPC
GRANT SELECT ON TABLE public.price_history TO authenticated;
-- Do NOT: GRANT INSERT ON price_history TO authenticated|anon

GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;
-- INSERT profiles only via handle_new_user trigger (owner); no client INSERT grant needed

-- If any serial sequences exist (prefer uuid defaults — none required):
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
```

**Init.sql checklist (assemble one file):** §3.1 CREATE TABLE + CHECKs (`current_unit_price >= 0`, trim product_code) + defaults `gen_random_uuid()` / `now()` → §3.3 indexes → §7.3 profiles trigger → §7.4.0 GRANTs → §7.4 RLS → §7.5 trigger + RPCs + function GRANTs.

#### 7.4.1 Mode A — MVP default `VITE_REQUIRE_LOGIN=false` (anon SELECT catalog)

```sql
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Catalog taxonomy: public read of active rows
CREATE POLICY materials_select_public ON materials
  FOR SELECT TO anon, authenticated
  USING (deleted_at IS NULL);

CREATE POLICY categories_select_public ON categories
  FOR SELECT TO anon, authenticated
  USING (deleted_at IS NULL);

CREATE POLICY suppliers_select_public ON suppliers
  FOR SELECT TO anon, authenticated
  USING (deleted_at IS NULL);

CREATE POLICY units_select_public ON units
  FOR SELECT TO anon, authenticated
  USING (deleted_at IS NULL);

-- materials: no INSERT policy for authenticated (create_material is SECURITY DEFINER).
-- Meta update + soft-delete only; price columns guarded by trigger §7.5.1
CREATE POLICY materials_update_admin ON materials
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY materials_delete_admin ON materials
  FOR DELETE TO authenticated
  USING (public.is_admin());
-- Prefer soft-delete (UPDATE deleted_at); hard DELETE optional/disabled in app

CREATE POLICY categories_write_admin ON categories
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY suppliers_write_admin ON suppliers
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY units_write_admin ON units
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- price_history: admin SELECT only; INSERT only via SECURITY DEFINER RPC
-- (no INSERT policy for authenticated → direct insert fails even if grant existed)
CREATE POLICY price_history_select_admin ON price_history
  FOR SELECT TO authenticated
  USING (public.is_admin());

-- profiles: self-read; admin read all; no client role self-promotion
CREATE POLICY profiles_select_self ON profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY profiles_update_self_display ON profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = (SELECT role FROM profiles WHERE id = auth.uid())
  );
-- Role changes: service role / SQL dashboard only
```

**Mode B — `VITE_REQUIRE_LOGIN=true`:** drop `anon` from SELECT policies (only `authenticated`); frontend route-guard catalog behind session. Migration can use two policy sets documented in README; default ship Mode A.

#### 7.5 Price integrity — DB enforcement (not SPA-only)

**Problem:** RLS `is_admin()` alone allows `UPDATE materials SET current_unit_price = …` without `price_history`.

**Chosen approach (MVP): session-flag + BEFORE UPDATE trigger** (option 1 from review). RPC sets `app.via_price_rpc = 1` for the transaction; trigger rejects price column changes otherwise. Complements:

- No `GRANT INSERT` on `price_history` to clients (history only via SECURITY DEFINER RPC).
- Adapter never sends price fields on meta `update()`.

##### 7.5.1 Guard trigger

```sql
CREATE OR REPLACE FUNCTION public.enforce_material_price_via_rpc()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.current_unit_price IS DISTINCT FROM OLD.current_unit_price
       OR NEW.price_updated_at IS DISTINCT FROM OLD.price_updated_at
    THEN
      IF coalesce(current_setting('app.via_price_rpc', true), '') <> '1' THEN
        RAISE EXCEPTION
          'current_unit_price/price_updated_at may only change via update_material_price or create_material RPC'
          USING ERRCODE = '42501';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_materials_price_rpc_only
  BEFORE UPDATE ON public.materials
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_material_price_via_rpc();
```

> Note: INSERT of initial price on create goes through `create_material` which sets columns on INSERT (trigger is UPDATE-only). Initial history row is written in the same RPC.

##### 7.5.2 RPC `update_material_price` (hardened)

```sql
CREATE OR REPLACE FUNCTION public.update_material_price(
  p_material_id uuid,
  p_unit_price numeric,
  p_note text DEFAULT NULL
) RETURNS materials
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row materials;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;

  IF p_unit_price IS NULL OR p_unit_price < 0 THEN
    RAISE EXCEPTION 'unit_price must be >= 0' USING ERRCODE = '22023';
  END IF;

  IF p_note IS NOT NULL AND char_length(p_note) > 500 THEN
    RAISE EXCEPTION 'note too long' USING ERRCODE = '22023';
  END IF;

  -- Allow this transaction to touch price columns
  PERFORM set_config('app.via_price_rpc', '1', true);

  INSERT INTO price_history (material_id, unit_price, currency, note, updated_by, effective_at)
  VALUES (p_material_id, p_unit_price, 'VND', p_note, auth.uid(), now());

  UPDATE materials
  SET current_unit_price = p_unit_price,
      price_updated_at = now(),
      updated_at = now()
  WHERE id = p_material_id AND deleted_at IS NULL
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    RAISE EXCEPTION 'material not found or deleted' USING ERRCODE = 'P0002';
  END IF;

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.update_material_price(uuid, numeric, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_material_price(uuid, numeric, text) TO authenticated;
```

##### 7.5.3 RPC `create_material` (full transactional contract)

**Mandated:** SupabaseAdapter.`create` calls **only** this RPC — never two REST inserts.

```sql
CREATE OR REPLACE FUNCTION public.create_material(
  p_name text,
  p_product_code text,
  p_specification text,
  p_category_id uuid,
  p_supplier_id uuid,
  p_unit_id uuid,
  p_unit_price numeric,
  p_note text DEFAULT NULL
) RETURNS materials
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row materials;
  v_code text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;

  v_code := trim(both FROM coalesce(p_product_code, ''));
  IF v_code = '' OR char_length(v_code) > 64 THEN
    RAISE EXCEPTION 'invalid product_code' USING ERRCODE = '22023';
  END IF;

  IF p_name IS NULL OR trim(p_name) = '' OR char_length(p_name) > 200 THEN
    RAISE EXCEPTION 'invalid name' USING ERRCODE = '22023';
  END IF;

  IF p_specification IS NOT NULL AND char_length(p_specification) > 500 THEN
    RAISE EXCEPTION 'specification too long' USING ERRCODE = '22023';
  END IF;

  IF p_note IS NOT NULL AND char_length(p_note) > 500 THEN
    RAISE EXCEPTION 'note too long' USING ERRCODE = '22023';
  END IF;

  IF p_unit_price IS NULL OR p_unit_price < 0 THEN
    RAISE EXCEPTION 'unit_price must be >= 0' USING ERRCODE = '22023';
  END IF;

  -- Taxonomy must exist and be active
  IF NOT EXISTS (SELECT 1 FROM categories WHERE id = p_category_id AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'category not found or deleted' USING ERRCODE = '23503';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM suppliers WHERE id = p_supplier_id AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'supplier not found or deleted' USING ERRCODE = '23503';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM units WHERE id = p_unit_id AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'unit not found or deleted' USING ERRCODE = '23503';
  END IF;

  -- Unique CI violation surfaces as 23505 from index uq_materials_product_code_active_ci
  -- Flag reserved for update path; insert is owner-side (no client INSERT grant)
  PERFORM set_config('app.via_price_rpc', '1', true);

  INSERT INTO materials (
    name, product_code, specification,
    category_id, supplier_id, unit_id,
    current_unit_price, currency, price_updated_at, note
  ) VALUES (
    trim(p_name), v_code, coalesce(p_specification, ''),
    p_category_id, p_supplier_id, p_unit_id,
    p_unit_price, 'VND', now(), p_note
  )
  RETURNING * INTO v_row;

  INSERT INTO price_history (
    material_id, unit_price, currency, note, updated_by, effective_at
  ) VALUES (
    v_row.id, p_unit_price, 'VND', coalesce(p_note, 'initial'), auth.uid(), now()
  );

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.create_material(
  text, text, text, uuid, uuid, uuid, numeric, text
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_material(
  text, text, text, uuid, uuid, uuid, numeric, text
) TO authenticated;
```

**Failure modes:**

| Condition | SQLSTATE / behavior | Adapter mapping |
|-----------|---------------------|-----------------|
| Not admin / no session | `42501` | `AuthError` |
| Validation (price, lengths, empty code) | `22023` | validation error toast |
| Taxonomy missing/deleted | `23503` | `NotFoundError` / `ConflictError` |
| Duplicate product_code (CI) | `23505` | `ConflictError` |
| Any error mid-function | full txn rollback — no orphan material or history | |

**LocalAdapter.create:** single read-modify-write: push material + `priceHistory` entry (`note: 'initial'`) → one `localStorage.setItem`. Same validation rules in TS.

##### 7.5.4 SupabaseAdapter call sites

```typescript
// updatePrice
const { data, error } = await supabase.rpc("update_material_price", {
  p_material_id: id,
  p_unit_price: unitPrice,
  p_note: note ?? null,
});

// create
const { data, error } = await supabase.rpc("create_material", {
  p_name: input.name,
  p_product_code: input.productCode,
  p_specification: input.specification,
  p_category_id: input.categoryId,
  p_supplier_id: input.supplierId,
  p_unit_id: input.unitId,
  p_unit_price: input.currentUnitPrice,
  p_note: input.note ?? null,
});
// if error.code === '23505' → throw new ConflictError(...)
```

### 8. Component structure (shadcn/ui)

#### 8.1 shadcn

| shadcn | Dùng cho |
|--------|----------|
| `Button`, `Input`, `Label` | Forms, search |
| `Card` | Item + dashboard |
| `Badge` | Unit / category chips |
| `Select`, `DropdownMenu` | Sort; mobile supplier filter |
| `Dialog`, `AlertDialog`, `Sheet` | Forms, delete confirm, mobile filters |
| `Table` | Admin lists + price history |
| `Skeleton`, `ScrollArea`, `Separator` | UX |
| `Toast` (sonner) | Success/**error** (bắt buộc trên mutation fail) |
| `Form` + RHF + zod | Admin |
| `Avatar`, `DropdownMenu` | User menu |

Mọi label Dialog/toast/button user-facing → **`copy.ts`**, override shadcn English defaults.

#### 8.2 Feature folders

```
src/components/
  layout/     AppHeader, AppSidebar, StatsBar, AdminLayout
  catalog/    SearchBar, SortToolbar, MaterialCard, MaterialList,
              CategoryFilter, SupplierFilter, EmptyState
  admin/      MaterialForm, UpdatePriceDialog, SupplierForm,
              CategoryForm, UnitForm, RecentPriceChanges, ConfirmDeleteDialog
  ui/         shadcn
src/lib/copy.ts
```

#### 8.3 MaterialCard contract

```tsx
<article>
  <h3>{material.name}</h3>
  <p className="text-muted-foreground">{material.specification}</p>
  <div>{copy.labels.code}: {material.productCode}</div>
  <div>{copy.labels.supplier}: {material.supplier?.name}</div>
  <div className="flex justify-between items-end">
    <Badge>{material.unit?.name}</Badge>
    <div className="text-right">
      <div className="text-lg font-semibold">{formatVnd(material.currentUnitPrice)}</div>
      <div className="text-xs text-muted-foreground">
        {copy.labels.updated}: {formatDateTimeVi(material.priceUpdatedAt)}
      </div>
    </div>
  </div>
</article>
```

```typescript
// src/lib/format.ts
export function formatDateTimeVi(iso: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}
```

### 9. File / folder structure

```
-QuotePoongCheon/
├── .github/workflows/ci.yml      # typecheck, lint, build
├── .nvmrc                        # 20
├── public/favicon.svg
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── types/domain.ts
│   ├── lib/
│   │   ├── utils.ts
│   │   ├── copy.ts
│   │   ├── format.ts
│   │   ├── search.ts
│   │   ├── validations.ts
│   │   ├── supabase/client.ts
│   │   └── data/
│   │       ├── types.ts
│   │       ├── index.ts
│   │       ├── local/
│   │       │   ├── db.ts           # load/save LocalDbDocument
│   │       │   ├── local-materials-repo.ts
│   │       │   ├── local-categories-repo.ts
│   │       │   ├── local-suppliers-repo.ts
│   │       │   ├── local-units-repo.ts
│   │       │   └── local-auth.ts
│   │       └── supabase/
│   │           ├── materials-repo.ts
│   │           ├── categories-repo.ts
│   │           ├── suppliers-repo.ts
│   │           ├── units-repo.ts
│   │           └── auth.ts
│   ├── hooks/
│   ├── components/
│   ├── pages/
│   └── routes/index.tsx
├── src/lib/search.test.ts        # vitest pure functions
├── src/lib/data/local/update-price.test.ts
├── supabase/migrations/20260711000000_init.sql
├── supabase/seed.sql
├── data/seed-materials.json
├── vercel.json                   # SPA rewrites (early)
├── .env.example
├── components.json
├── package.json
└── README.md
```

### 10. Seed & LocalAdapter schema

#### 10.1 `localStorage` document (`quotepoongcheon:v1`)

```typescript
interface LocalDbDocument {
  version: 1;
  categories: Category[];
  suppliers: Supplier[];
  units: Unit[];
  materials: Material[];       // without required nested relations stored flat
  priceHistory: PriceHistoryEntry[];
  // profiles optional mock for local auth
  mockProfile?: Profile | null;
}
```

- **First load:** parse `data/seed-materials.json` → write localStorage.
- **`updatePrice` local:** single read → push history → patch material → **one** `localStorage.setItem`.
- **`create` local:** push material + initial history → one write.
- ID: **`crypto.randomUUID()`** for new rows; seed file uses **UUID strings** (not `mat-1`).
- Switching `VITE_DATA_SOURCE` **không** migrate IDs/data giữa local và Supabase — expected; document in README.

#### 10.2 Seed JSON shape (UUID example)

```json
{
  "version": 1,
  "categories": [
    {
      "id": "11111111-1111-4111-8111-111111111101",
      "name": "Thép",
      "slug": "thep",
      "sortOrder": 1
    }
  ],
  "suppliers": [
    {
      "id": "22222222-2222-4222-8222-222222222201",
      "name": "Thép Việt",
      "code": "TV"
    }
  ],
  "units": [
    {
      "id": "33333333-3333-4333-8333-333333333301",
      "name": "Cây",
      "symbol": "cây"
    }
  ],
  "materials": [
    {
      "id": "44444444-4444-4444-8444-444444444401",
      "name": "Ống thép mạ kẽm D34",
      "productCode": "OT-GK-D34",
      "specification": "D34 x 1.2mm x 6m",
      "categoryId": "11111111-1111-4111-8111-111111111101",
      "supplierId": "22222222-2222-4222-8222-222222222201",
      "unitId": "33333333-3333-4333-8333-333333333301",
      "currentUnitPrice": 185000,
      "currency": "VND",
      "priceUpdatedAt": "2026-07-02T07:30:00.000Z"
    }
  ],
  "priceHistory": [
    {
      "id": "55555555-5555-4555-8555-555555555501",
      "materialId": "44444444-4444-4444-8444-444444444401",
      "unitPrice": 185000,
      "currency": "VND",
      "note": "initial",
      "updatedBy": null,
      "effectiveAt": "2026-07-02T07:30:00.000Z"
    }
  ]
}
```

~15–30 materials, 4–6 categories, 5–8 suppliers, 5+ units.

### 11. Deployment & operability

```mermaid
flowchart LR
  Dev[push main] --> GH[GitHub]
  GH --> CI[GitHub Actions]
  CI --> Vercel[Vercel]
  Vercel --> Users
  Users --> SupaProd[Supabase prod]
  Dev --> SupaStaging[Supabase staging]
```

| Layer | Service |
|-------|---------|
| FE | Vercel + `vercel.json` SPA fallback |
| DB/Auth prod | Supabase project `quotepoongcheon-prod` |
| DB/Auth staging | Supabase project `quotepoongcheon-staging` (bắt buộc trước PR7 merge) |
| Node | 20 LTS |

**`vercel.json` (ship early — PR1.5 / with PR2):**

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

**Go-live checklist (README):**

1. Confirm GitHub repo access + Node 20.
2. Create `quotepoongcheon-staging` and `quotepoongcheon-prod` Supabase projects.
3. Run migrations + seed on staging; promote admin; test RLS (anon can SELECT, cannot UPDATE); test **direct price UPDATE fails** (trigger); test **create_material** writes history.
4. Vercel env: `VITE_DATA_SOURCE=supabase`, anon keys, `VITE_REQUIRE_LOGIN=false`, `VITE_ENABLE_ADMIN` unset.
5. Disable public signup.
6. **Supabase Auth URLs:** set **Site URL** to production Vercel origin (e.g. `https://<app>.vercel.app`); add **Redirect URLs** for production + staging Vercel URLs (and local `http://localhost:5173/**` for dev). Without this, login redirect after deploy fails.
7. **Backup:** free-tier limits — weekly manual SQL dump or dashboard backup; decision recorded. Prefer upgrade if pricing data is critical.
8. Hidden admin **Export JSON** (dev or admin tool) for emergency offline copy of catalog.
9. Password reset via Supabase documented.
10. Mutation failures: **toast lỗi VI** + `console.error`; optional Sentry DSN later.

**Rollback:** Vercel FE rollback; DB forward-only migrations; restore price from `price_history` manually.

**Cost:** ≈$0 MVP; monitor Supabase free limits.

### 12. Non-functional targets

| Metric | Target |
|--------|--------|
| Catalog FCP | &lt; 2s office network |
| Client filter 2k | &lt; 50ms |
| Price update p95 | &lt; 500ms |
| Concurrent users | &lt; 50 |
| Dataset MVP | &lt; 5_000 materials |
| Calendar time (1 dev) | **~3–4 weeks** incl. PO feedback |

---

## API / Interface Changes

Greenfield. Factory:

```typescript
export function getRepositories(): Repositories {
  const source = import.meta.env.VITE_DATA_SOURCE ?? "local";
  if (source === "supabase") return createSupabaseRepos();
  return createLocalRepos();
}
```

DB snake_case ↔ TS camelCase chỉ trong adapter.

---

## Data Model Changes

Initial schema only — full SQL in `supabase/migrations/20260711000000_init.sql`.

**PR6 init.sql ordered checklist:**

1. `CREATE TABLE` categories, suppliers, units, materials, price_history, profiles — `NOT NULL` / defaults / `CHECK (current_unit_price >= 0)` / FK `ON DELETE RESTRICT` (see §3.1–3.2).
2. Indexes §3.3 including **case-insensitive** `uq_materials_product_code_active_ci`.
3. `handle_new_user` + profiles trigger §7.3.
4. Table **GRANTs** §7.4.0.
5. RLS Mode A §7.4.1.
6. Price guard trigger §7.5.1.
7. RPCs `update_material_price`, `create_material` + function REVOKE/GRANT §7.5.2–7.5.3.
8. Seed SQL.

No `pg_trgm` in init.

---

## Alternatives Considered

### A — Next.js App Router  
Reject MVP: SPA đủ; heavier.

### B — Firebase  
Secondary; relational pricing weaker.

### C — localStorage only forever  
Demo only.

### D — Google Sheets backend  
Reject production.

### E — Airtable / Notion as DB  
Reject: no strong RLS, weak relational integrity for price audit.

### F — SharePoint list  
Reject primary store; Microsoft SSO có thể phase-2 IdP later without using list as DB.

### G — Custom Node API + Postgres  
Correct long-term nếu on-prem; defer until team/backend need.

---

## Security & Privacy

| Threat | Severity | Mitigation |
|--------|----------|------------|
| Anonymous price tampering | **High** | RLS + admin RPC; no service key in client |
| Admin/REST bypass price without history | **High** | **BEFORE UPDATE trigger** + `app.via_price_rpc`; no client INSERT grant on `price_history` |
| Create without history / orphan rows | **High** | **`create_material` RPC only** — single txn insert material + history |
| Leaked anon key | Medium | Expected public; RLS gate |
| Open admin UI + misconfigured RLS | **High** | Auth matrix; prod ignores `VITE_ENABLE_ADMIN`; staging RLS test |
| Public signup → privilege | **High** | Disable signup; role CHECK; no self-promote |
| XSS | Medium | React defaults; note max-len; CSP |
| Price scraping | Medium | Corporate URL; optional `VITE_REQUIRE_LOGIN` |
| Partial price update | **High** | RPC-only path + DB trigger |
| History leak to viewers | Medium | RLS admin-only SELECT on `price_history`; no anon GRANT |
| Auth redirect broken after deploy | Medium | Site URL + Redirect URLs on go-live checklist |

---

## Observability

- Toast + console on mutation failure (required MVP).
- Supabase Auth/API logs.
- Optional Sentry post-MVP.
- No product analytics required MVP.

---

## Rollout Plan

| Phase | PRs | Calendar (indicative) |
|-------|-----|------------------------|
| 0 Foundation | PR1, PR1.5, PR2 | Week 1 |
| 1 Catalog | PR3, PR4 | Week 1–2 |
| 2 Admin local | PR5a, PR5b | Week 2 |
| 3 Supabase | PR6, PR7 | Week 3 |
| 4 Deploy polish | PR8 | Week 3–4 |
| Optional | PR9 | After MVP |

Feature flags: `VITE_DATA_SOURCE`, `VITE_REQUIRE_LOGIN`, `VITE_ENABLE_ADMIN` (local only authz).

---

## Open Questions

### Confirmed defaults (pending PO override)

1. **Multi-supplier:** single supplier/price per material MVP; phase-2 `material_offers` (§3.5).  
2. **Public read:** yes; `VITE_REQUIRE_LOGIN=false`.  
3. **Price history UI:** admin-only.  
4. **Excel:** out of MVP (PR9+).  
5. **Timezone:** `Asia/Ho_Chi_Minh`, `dd/MM/yyyy HH:mm`.  
6. **Auth matrix:** local DEV/`VITE_ENABLE_ADMIN`; Supabase RLS+role only.

### Still open (non-blocking MVP)

- Brand color và logo chính thức đã được áp dụng; asset nằm tại `public/poongcheon-logo.jfif`.
- Có bật `VITE_REQUIRE_LOGIN=true` sau khi ship nội bộ công khai URL?
- Prefer promote multi-offer earlier than phase-2?

### Pre-flight before PR7

- Confirm GitHub remote access.
- Create Supabase staging/prod + Vercel project.
- Pin Node 20 in README / `.nvmrc`.

---

## References

- Repo: https://github.com/anhkhoavan24-art/-QuotePoongCheon.git  
- Vite, React Router, Tailwind, shadcn/ui, Supabase Auth/RLS, TanStack Query, Zod, Vitest  

---

## PR Plan

### PR 1 — Project scaffold

| | |
|--|--|
| **Title** | `chore: scaffold Vite React TS with Tailwind and shadcn/ui` |
| **Files** | `package.json`, Vite/TS/Tailwind configs, `components.json`, baseline `src/components/ui/*`, `src/lib/utils.ts`, `src/lib/copy.ts` stub, `.nvmrc`, `.gitignore`, README setup, **Vitest** config |
| **Depends** | — |
| **Description** | App dev server chạy; Node 20; shadcn theme; path `@/`. |

### PR 1.5 — CI + SPA rewrite

| | |
|--|--|
| **Title** | `chore: GitHub Actions CI and Vercel SPA rewrites` |
| **Files** | `.github/workflows/ci.yml` (`tsc`, lint, `vitest`, `vite build`), `vercel.json` |
| **Depends** | PR 1 |
| **Description** | Deep-link safe early; block broken main. |

### PR 2 — App shell & routes

| | |
|--|--|
| **Title** | `feat: app shell, routes, Vietnamese layout chrome` |
| **Files** | `routes/`, layout components, page placeholders, `copy.ts` chrome strings |
| **Depends** | PR 1 |
| **Description** | IA routes; stats placeholders; mobile Sheet. |

### PR 3 — Domain + LocalAdapter + seed

| | |
|--|--|
| **Title** | `feat: domain types, local DB document, UUID seed` |
| **Files** | `domain.ts`, `data/types.ts`, local repos, `data/seed-materials.json` (UUID + priceHistory), `format.ts`, tests for local `updatePrice` atomicity |
| **Depends** | PR 1 |
| **Description** | Full repository interfaces stubbed/implemented local; `VITE_DATA_SOURCE=local`. |

### PR 4 — Catalog UX

| | |
|--|--|
| **Title** | `feat: catalog search, filters, sort, material cards` |
| **Files** | `search.ts` + **required tests** `matchesMaterial`/`sortMaterials`, catalog components, CatalogPage, StatsBar |
| **Depends** | PR 2, PR 3 |
| **Description** | PO UX complete for read path; single supplier filter control. |

### PR 5a — Admin materials + price

| | |
|--|--|
| **Title** | `feat: admin materials CRUD and atomic price updates (local)` |
| **Files** | AdminMaterialsPage, MaterialForm, UpdatePriceDialog, ConfirmDeleteDialog, validations, local auth gate matrix |
| **Depends** | PR 3, PR 4 |
| **Description** | Materials + price only; LocalAdapter atomic create+history and updatePrice; soft-delete confirm; admin list **active only** (no undelete). Supabase paths land in PR7 via RPCs. |

### PR 5b — Admin taxonomy CRUD

| | |
|--|--|
| **Title** | `feat: admin categories, suppliers, units CRUD (local)` |
| **Files** | AdminSuppliers/Categories/Units pages, forms, referential soft-delete rules, AdminDashboard (counts + recent 10) |
| **Depends** | PR 5a |
| **Description** | Split review surface from 5a. |

### PR 6 — Supabase schema + RLS + RPC

| | |
|--|--|
| **Title** | `feat(db): init schema, GRANTs, RLS, price trigger, create/update material RPCs` |
| **Files** | `supabase/migrations/*`, `seed.sql`, README DB section |
| **Depends** | PR 3 |
| **Description** | Full ordered init.sql checklist (§ Data Model Changes): tables, CI unique index, GRANTs, RLS Mode A, `enforce_material_price_via_rpc` trigger, `update_material_price` + `create_material` RPCs; no service key in repo. |

### PR 7 — SupabaseAdapter + Auth

| | |
|--|--|
| **Title** | `feat: Supabase adapter, RPC price path, admin auth roles` |
| **Files** | supabase client/repos/auth, LoginPage, route guards, `.env.example` |
| **Depends** | PR 5b, PR 6 |
| **Description** | Production path: `rpc('create_material')` / `rpc('update_material_price')` only; map 23505→ConflictError; pre-flight staging + Auth redirect URLs. |

### PR 8 — Deploy runbook + polish

| | |
|--|--|
| **Title** | `chore: production runbook, operability, UX polish` |
| **Files** | README go-live, skeletons, a11y, export JSON dev tool, error toasts audit |
| **Depends** | PR 7 |
| **Description** | Staging/prod checklist; backup cadence note. |

### PR 9 (optional) — Unaccent search + CSV

| | |
|--|--|
| **Title** | `feat: Vietnamese unaccent search and CSV import/export` |
| **Depends** | PR 4, PR 7 |
| **Description** | Out of MVP acceptance. |

### Dependency graph

```mermaid
flowchart TD
  P1[PR1 Scaffold] --> P15[PR1.5 CI + vercel.json]
  P1 --> P2[PR2 Shell]
  P1 --> P3[PR3 Domain local]
  P2 --> P4[PR4 Catalog]
  P3 --> P4
  P3 --> P5a[PR5a Materials price]
  P4 --> P5a
  P5a --> P5b[PR5b Taxonomy dashboard]
  P3 --> P6[PR6 Supabase SQL]
  P5b --> P7[PR7 Supabase Auth]
  P6 --> P7
  P7 --> P8[PR8 Deploy]
  P4 --> P9[PR9 Optional]
  P7 --> P9
```

### Minimum test bar

| Area | Required |
|------|----------|
| `matchesMaterial` / `sortMaterials` | unit tests |
| Local `updatePrice` + `create` history | unit tests |
| CI | tsc + lint + vitest + build |
| RLS / integrity | staging: anon SELECT OK; anon UPDATE fails; viewer history denied; **direct admin UPDATE price fails (trigger)**; create_material leaves history row |

---

*End of design document — QuotePoongCheon Draft Revision 2 — 2026-07-11*
