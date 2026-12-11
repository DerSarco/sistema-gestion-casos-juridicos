"use client";

export const DEFAULT_PAGE_SIZE = 11;

export function getPageCount(totalItems: number, pageSize = DEFAULT_PAGE_SIZE) {
  return Math.max(1, Math.ceil(totalItems / pageSize));
}

export function clampPage(page: number, totalItems: number, pageSize = DEFAULT_PAGE_SIZE) {
  return Math.min(Math.max(1, page), getPageCount(totalItems, pageSize));
}

export function getPageRange(page: number, totalItems: number, pageSize = DEFAULT_PAGE_SIZE) {
  if (totalItems === 0) return { start: 0, end: 0 };
  const safePage = clampPage(page, totalItems, pageSize);
  const start = (safePage - 1) * pageSize + 1;
  return { start, end: Math.min(start + pageSize - 1, totalItems) };
}

export function getVisiblePages(page: number, pageCount: number) {
  const length = Math.min(5, pageCount);
  const first = Math.min(Math.max(1, page - 2), Math.max(1, pageCount - length + 1));
  return Array.from({ length }, (_, index) => first + index);
}

type PaginationProps = {
  page: number;
  totalItems: number;
  totalRecords: number;
  itemLabel: string;
  onPageChange: (page: number) => void;
  pageSize?: number;
};

export function Pagination({
  page,
  totalItems,
  totalRecords,
  itemLabel,
  onPageChange,
  pageSize = DEFAULT_PAGE_SIZE,
}: PaginationProps) {
  const pageCount = getPageCount(totalItems, pageSize);
  const safePage = clampPage(page, totalItems, pageSize);
  const range = getPageRange(safePage, totalItems, pageSize);

  return (
    <footer className="table-footer">
      <span>
        Mostrando {range.start}–{range.end} de {totalItems} {itemLabel}
        {totalItems !== totalRecords ? ` filtrados (${totalRecords} en el estudio)` : ""}
      </span>
      {pageCount > 1 && (
        <nav className="pagination" aria-label={`Paginación de ${itemLabel}`}>
          <button
            type="button"
            aria-label="Página anterior"
            disabled={safePage === 1}
            onClick={() => onPageChange(safePage - 1)}
          >
            ‹
          </button>
          {getVisiblePages(safePage, pageCount).map((number) => (
            <button
              type="button"
              key={number}
              className={number === safePage ? "current" : undefined}
              aria-label={`Página ${number}`}
              aria-current={number === safePage ? "page" : undefined}
              onClick={() => onPageChange(number)}
            >
              {number}
            </button>
          ))}
          <button
            type="button"
            aria-label="Página siguiente"
            disabled={safePage === pageCount}
            onClick={() => onPageChange(safePage + 1)}
          >
            ›
          </button>
        </nav>
      )}
    </footer>
  );
}
