import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { copy } from "@/lib/copy";

type DataPaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

type PageItem = number | "ellipsis-start" | "ellipsis-end";

function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const visiblePages = [...pages]
    .filter((item) => item >= 1 && item <= totalPages)
    .sort((a, b) => a - b);
  const items: PageItem[] = [];

  visiblePages.forEach((item, index) => {
    const previous = visiblePages[index - 1];
    if (previous && item - previous > 1) {
      items.push(previous === 1 ? "ellipsis-start" : "ellipsis-end");
    }
    items.push(item);
  });

  return items;
}

export function DataPagination({
  page,
  totalPages,
  onPageChange,
}: DataPaginationProps) {
  if (totalPages <= 1) return null;

  function selectPage(nextPage: number) {
    onPageChange(Math.min(Math.max(nextPage, 1), totalPages));
  }

  return (
    <Pagination aria-label={copy.pagination.label}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#"
            text={copy.pagination.previous}
            aria-label={copy.pagination.previousLabel}
            aria-disabled={page === 1}
            tabIndex={page === 1 ? -1 : undefined}
            className={page === 1 ? "pointer-events-none opacity-50" : undefined}
            onClick={(event) => {
              event.preventDefault();
              selectPage(page - 1);
            }}
          />
        </PaginationItem>

        {getPageItems(page, totalPages).map((item) => (
          <PaginationItem key={item}>
            {typeof item === "number" ? (
              <PaginationLink
                href="#"
                isActive={item === page}
                aria-label={`${copy.pagination.page} ${item}`}
                onClick={(event) => {
                  event.preventDefault();
                  selectPage(item);
                }}
              >
                {item}
              </PaginationLink>
            ) : (
              <PaginationEllipsis />
            )}
          </PaginationItem>
        ))}

        <PaginationItem>
          <PaginationNext
            href="#"
            text={copy.pagination.next}
            aria-label={copy.pagination.nextLabel}
            aria-disabled={page === totalPages}
            tabIndex={page === totalPages ? -1 : undefined}
            className={
              page === totalPages ? "pointer-events-none opacity-50" : undefined
            }
            onClick={(event) => {
              event.preventDefault();
              selectPage(page + 1);
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
