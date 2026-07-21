import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MaterialFormDialog } from "@/components/admin/MaterialFormDialog";

describe("MaterialFormDialog", () => {
  it("hiển thị nhãn thay vì UUID cho các trường lựa chọn", () => {
    render(
      <MaterialFormDialog
        open
        mode="create"
        material={null}
        categories={[
          {
            id: "category-uuid",
            name: "Vật tư điện",
            slug: "vat-tu-dien",
            sortOrder: 1,
            createdAt: "2026-07-21T00:00:00.000Z",
            deletedAt: null,
          },
        ]}
        suppliers={[
          {
            id: "supplier-uuid",
            name: "PoongCheon",
            createdAt: "2026-07-21T00:00:00.000Z",
            deletedAt: null,
          },
        ]}
        units={[
          {
            id: "unit-uuid",
            name: "Cái",
            createdAt: "2026-07-21T00:00:00.000Z",
            deletedAt: null,
          },
        ]}
        onOpenChange={vi.fn()}
        onSaved={vi.fn()}
      />,
    );

    expect(screen.getByText("Vật tư điện")).toBeInTheDocument();
    expect(screen.getByText("PoongCheon")).toBeInTheDocument();
    expect(screen.getByText("Cái")).toBeInTheDocument();
    expect(screen.queryByText("category-uuid")).not.toBeInTheDocument();
    expect(screen.queryByText("supplier-uuid")).not.toBeInTheDocument();
    expect(screen.queryByText("unit-uuid")).not.toBeInTheDocument();
  });
});
