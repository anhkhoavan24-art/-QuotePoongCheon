import type { LocalDbDocument } from "@/lib/domain";
import seed from "@/data/seed-materials.json";

export const LOCAL_DB_KEY = "quotepoongcheon:v1";

function cloneSeed(): LocalDbDocument {
  return structuredClone(seed as LocalDbDocument);
}

export function loadLocalDb(): LocalDbDocument {
  try {
    const raw = localStorage.getItem(LOCAL_DB_KEY);
    if (!raw) {
      const doc = cloneSeed();
      localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(doc));
      return doc;
    }
    return JSON.parse(raw) as LocalDbDocument;
  } catch {
    return cloneSeed();
  }
}

export function saveLocalDb(doc: LocalDbDocument): void {
  localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(doc));
}

/** Replace local DB with seed (dev utility). */
export function resetLocalDbFromSeed(): LocalDbDocument {
  const doc = cloneSeed();
  saveLocalDb(doc);
  return doc;
}

export function newId(): string {
  return crypto.randomUUID();
}
