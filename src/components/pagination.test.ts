import { describe, expect, it } from "vitest";
import { clampPage, getPageCount, getPageRange, getVisiblePages } from "./pagination";

describe("paginación de listados", () => {
  it("calcula páginas de 11 registros", () => {
    expect(getPageCount(0)).toBe(1);
    expect(getPageCount(11)).toBe(1);
    expect(getPageCount(12)).toBe(2);
    expect(getPageCount(250)).toBe(23);
  });

  it("limita la página al rango disponible", () => {
    expect(clampPage(0, 250)).toBe(1);
    expect(clampPage(24, 250)).toBe(23);
  });

  it("informa el rango visible", () => {
    expect(getPageRange(1, 250)).toEqual({ start: 1, end: 11 });
    expect(getPageRange(23, 250)).toEqual({ start: 243, end: 250 });
    expect(getPageRange(1, 0)).toEqual({ start: 0, end: 0 });
  });

  it("muestra hasta cinco páginas cercanas a la actual", () => {
    expect(getVisiblePages(1, 10)).toEqual([1, 2, 3, 4, 5]);
    expect(getVisiblePages(6, 10)).toEqual([4, 5, 6, 7, 8]);
    expect(getVisiblePages(10, 10)).toEqual([6, 7, 8, 9, 10]);
  });
});
