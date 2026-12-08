import { describe, expect, it } from "vitest";
import { buildSyntheticStudyData } from "./synthetic-data";

const catalogId = (type: string, code: string) =>
  `catalog-${type.toLowerCase()}-${code.toLowerCase()}`;

const baseConfig = {
  studyIndex: 1 as const,
  studyId: "10000000-0000-4000-8000-000000000001",
  studyCode: "A" as const,
  clientCount: 248,
  caseCount: 248,
  clientStart: 3,
  caseStart: 3,
  partnerId: "10000000-0000-4000-8000-000000000201",
  lawyerIds: [
    "10000000-0000-4000-8000-000000000202",
    "10000000-0000-4000-8000-000000000205",
  ],
  assistantId: "10000000-0000-4000-8000-000000000203",
  catalogId,
};

function validRutDigit(body: string) {
  let sum = 0;
  let multiplier = 2;
  for (const digit of [...body].reverse()) {
    sum += Number(digit) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const expected = 11 - (sum % 11);
  return expected === 11 ? "0" : expected === 10 ? "K" : String(expected);
}

describe("carga sintética de aceptación", () => {
  it("es determinista y genera relaciones completas", () => {
    const first = buildSyntheticStudyData(baseConfig);
    const second = buildSyntheticStudyData(baseConfig);

    expect(second).toEqual(first);
    expect(first.clients).toHaveLength(248);
    expect(first.legalCases).toHaveLength(248);
    expect(first.laborData).toHaveLength(248);
    expect(first.participations.length).toBeGreaterThan(248);
    expect(first.relevantDates.length).toBeGreaterThan(150);
    expect(new Set(first.clients.map((item) => item.id))).toHaveLength(248);
    expect(new Set(first.legalCases.map((item) => item.id))).toHaveLength(248);
  });

  it("marca todos los valores personales como ficticios o reservados para pruebas", () => {
    const data = buildSyntheticStudyData(baseConfig);

    for (const client of data.clients) {
      expect(client.displayName).toMatch(/^Cliente Ficticio A-/);
      expect(client.email).toMatch(/@example\.test$/);
      expect(client.phone).toMatch(/^\+569000/);
      expect(client.rutNormalized).toMatch(/^\d{9}$/);
      expect(client.rutNormalized.at(-1)).not.toBe(
        validRutDigit(client.rutNormalized.slice(0, -1)),
      );
    }
    for (const legalCase of data.legalCases) {
      expect(legalCase.title).toMatch(/^Caso laboral ficticio A-/);
      expect(legalCase.notes).toContain("Registro sintético");
    }
  });

  it("distribuye materias, etapas, responsables y estados", () => {
    const data = buildSyntheticStudyData(baseConfig);

    expect(new Set(data.legalCases.map((item) => item.matterId)).size).toBe(6);
    expect(new Set(data.legalCases.map((item) => item.stageId)).size).toBe(9);
    expect(new Set(data.participations.map((item) => item.participantId))).toEqual(
      new Set([...baseConfig.lawyerIds, baseConfig.assistantId]),
    );
    expect(data.legalCases.some((item) => item.lifecycleStatus === "ARCHIVED")).toBe(true);
    expect(data.legalCases.some((item) => item.rit !== null)).toBe(true);
  });
});
