import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataPagination } from "./DataPagination";

describe("DataPagination", () => {
  it("changes to a selected page", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <DataPagination page={1} totalPages={5} onPageChange={onPageChange} />,
    );

    await user.click(screen.getByRole("button", { name: "Trang 3" }));

    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("disables previous navigation on the first page", () => {
    render(<DataPagination page={1} totalPages={3} onPageChange={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: "Đi tới trang trước" }),
    ).toHaveAttribute("aria-disabled", "true");
  });

  it("does not render when there is only one page", () => {
    const { container } = render(
      <DataPagination page={1} totalPages={1} onPageChange={vi.fn()} />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
