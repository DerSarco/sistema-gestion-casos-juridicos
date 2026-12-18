import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const removedLegacyFiles = [
  "src/components/session-store.tsx",
  "src/components/cases-screen.tsx",
  "src/components/case-detail.tsx",
  "src/components/case-form.tsx",
  "src/components/change-status-form.tsx",
  "src/fixtures/ui-data.ts",
  "src/fixtures/cases.ts",
];

describe("límite público de autenticación", () => {
  it("no conserva el store ni las pantallas cliente heredadas", () => {
    expect(removedLegacyFiles.filter((file) => existsSync(file))).toEqual([]);
  });

  it("mantiene el layout raíz libre de proveedores con datos de dominio", () => {
    const layout = readFileSync("src/app/layout.tsx", "utf8");

    expect(layout).not.toContain("SessionStoreProvider");
    expect(layout).not.toContain("session-store");
    expect(layout).not.toContain("fixtures/");
  });
});
