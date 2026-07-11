import { beforeEach, describe, expect, it } from "vitest";
import { LOCAL_DB_KEY, resetLocalDbFromSeed } from "@/lib/data/local-db";
import { LocalMaterialsRepository } from "@/lib/data/local-materials-repo";

describe("LocalMaterialsRepository.updatePrice", () => {
  beforeEach(() => {
    localStorage.clear();
    resetLocalDbFromSeed();
  });

  it("updates price and appends history atomically", async () => {
    const repo = new LocalMaterialsRepository();
    const list = await repo.listWithRelations();
    expect(list.length).toBeGreaterThan(0);
    const first = list[0];
    const beforeHist = await repo.listPriceHistory(first.id);

    const updated = await repo.updatePrice(first.id, {
      unitPrice: first.currentUnitPrice + 1000,
      note: "test bump",
    });

    expect(updated.currentUnitPrice).toBe(first.currentUnitPrice + 1000);
    const afterHist = await repo.listPriceHistory(first.id);
    expect(afterHist.length).toBe(beforeHist.length + 1);
    expect(afterHist[0].unitPrice).toBe(first.currentUnitPrice + 1000);
    expect(afterHist[0].note).toBe("test bump");

    // persisted
    const raw = localStorage.getItem(LOCAL_DB_KEY);
    expect(raw).toBeTruthy();
    const doc = JSON.parse(raw!);
    const m = doc.materials.find((x: { id: string }) => x.id === first.id);
    expect(m.currentUnitPrice).toBe(first.currentUnitPrice + 1000);
  });
});
