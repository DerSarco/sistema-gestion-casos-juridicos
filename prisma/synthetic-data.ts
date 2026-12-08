const MATTER_CODES = [
  "DISMISSAL",
  "DISMISSAL",
  "DISMISSAL",
  "DISMISSAL",
  "GUARDIANSHIP",
  "GUARDIANSHIP",
  "COLLECTION",
  "COLLECTION",
  "ANTI_UNION",
  "COLLECTIVE",
  "OTHER",
] as const;

const STAGE_CODES = [
  "INTAKE",
  "INTAKE",
  "CLASSIFICATION",
  "HEARING_PRE",
  "DISTRIBUTION",
  "DRAFTING",
  "DRAFTING",
  "JUDICIAL_FOLLOW_UP",
  "JUDICIAL_FOLLOW_UP",
  "PREPARATORY_HEARING",
  "TRIAL_OR_SETTLEMENT",
  "CLOSURE",
] as const;

const DATE_TYPE_CODES = [
  "LABOR",
  "COMPARISON",
  "FILING",
  "HEARING",
  "FOLLOW_UP",
  "MANUAL_EXPIRY",
] as const;

const COMPANY_WORDS = [
  "Alerce",
  "Bruma",
  "Canelo",
  "Duna",
  "Estuario",
  "Fiordo",
  "Granito",
  "Horizonte",
] as const;

function serial(value: number, length = 12) {
  return String(value).padStart(length, "0");
}

function uuid(group: string, value: number) {
  return `${group.padEnd(8, "0")}-0000-4000-8000-${serial(value)}`;
}

function invalidRut(studyIndex: number, index: number) {
  const body = String(70_000_000 + studyIndex * 1_000_000 + index);
  let sum = 0;
  let multiplier = 2;
  for (const digit of [...body].reverse()) {
    sum += Number(digit) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const expected = 11 - (sum % 11);
  const validDigit = expected === 11 ? "0" : expected === 10 ? "K" : String(expected);
  const invalidDigit = validDigit === "9" ? "8" : "9";
  return `${body}${invalidDigit}`;
}

function dateAt(index: number, offsetDays = 0, year = 2026) {
  const day = ((index * 13 + offsetDays) % 330) + 1;
  return new Date(Date.UTC(year, 0, day, 12, 0, 0));
}

export type SyntheticStudyConfig = {
  studyIndex: 1 | 2;
  studyId: string;
  studyCode: "A" | "B";
  clientCount: number;
  caseCount: number;
  clientStart: number;
  caseStart: number;
  partnerId: string;
  lawyerIds: string[];
  assistantId: string;
  catalogId: (type: string, code: string) => string;
};

export function buildSyntheticStudyData(config: SyntheticStudyConfig) {
  const groupPrefix = config.studyCode === "A" ? "a" : "b";
  const clients = Array.from({ length: config.clientCount }, (_, offset) => {
    const index = config.clientStart + offset;
    return {
      id: uuid(`${groupPrefix}100000`, index),
      studyId: config.studyId,
      displayName: `Cliente Ficticio ${config.studyCode}-${serial(index, 3)}`,
      rutNormalized: invalidRut(config.studyIndex, index),
      phone: `+569000${serial(config.studyIndex * 1_000 + index, 5)}`,
      email: `cliente-${config.studyCode.toLowerCase()}-${serial(index, 3)}@example.test`,
      originMatter: `Consulta laboral ficticia ${MATTER_CODES[index % MATTER_CODES.length].toLowerCase()}`,
    };
  });

  const legalCases = Array.from({ length: config.caseCount }, (_, offset) => {
    const index = config.caseStart + offset;
    const client = clients[offset % clients.length];
    const matterCode = MATTER_CODES[index % MATTER_CODES.length];
    const stageCode = STAGE_CODES[index % STAGE_CODES.length];
    const collective = matterCode === "COLLECTIVE" || matterCode === "ANTI_UNION";
    return {
      id: uuid(`${groupPrefix}200000`, index),
      studyId: config.studyId,
      clientId: client.id,
      matterId: config.catalogId("MATTER", matterCode),
      natureId: config.catalogId("CASE_NATURE", collective ? "COLLECTIVE" : "INDIVIDUAL"),
      statusId: config.catalogId("CASE_STATUS", "ENTERED"),
      stageId: config.catalogId("STAGE", stageCode),
      procedureId: config.catalogId("PROCEDURE", "GENERAL"),
      internalCode: `DEMO-${config.studyCode}-${serial(index, 3)}`,
      title: `Caso laboral ficticio ${config.studyCode}-${serial(index, 3)}`,
      lifecycleStatus: stageCode === "CLOSURE" ? ("ARCHIVED" as const) : ("ACTIVE" as const),
      court: index % 4 === 0 ? `Tribunal Ficticio ${config.studyCode}-${(index % 5) + 1}` : null,
      rit: index % 4 === 0 ? `F-${serial(index, 4)}-2026` : null,
      judicialRole: index % 4 === 0 ? `Rol ficticio ${config.studyCode}-${serial(index, 4)}` : null,
      notes: `Registro sintético para pruebas de aceptación. Serie ${config.studyCode}-${serial(index, 3)}.`,
      createdAt: dateAt(index),
      updatedAt: dateAt(index, 7),
    };
  });

  const laborData = legalCases.map((legalCase, offset) => {
    const index = config.caseStart + offset;
    const matterCode = MATTER_CODES[index % MATTER_CODES.length];
    const collective = matterCode === "COLLECTIVE" || matterCode === "ANTI_UNION";
    return {
      id: uuid(`${groupPrefix}300000`, index),
      studyId: config.studyId,
      caseId: legalCase.id,
      employerOrCounterparty: `Empresa Ficticia ${COMPANY_WORDS[index % COMPANY_WORDS.length]} ${config.studyCode}-${(index % 12) + 1}`,
      employmentStartDate: collective ? null : dateAt(index, 0, 2021 + (index % 4)),
      dismissalDate: matterCode === "DISMISSAL" ? dateAt(index, 0, 2026) : null,
      dismissalGroundId: matterCode === "DISMISSAL" ? config.catalogId("DISMISSAL_GROUND", "FICTIONAL") : null,
      collectiveOrganization: collective ? `Organización Ficticia ${config.studyCode}-${(index % 9) + 1}` : null,
      collectiveActionType: collective ? "Actuación colectiva ficticia" : null,
      storeOrBranch: `Sucursal Ficticia ${(index % 16) + 1}`,
      severanceDetails: index % 3 === 0 ? "Finiquito ficticio pendiente de revisión" : null,
      amount: index % 5 === 0 ? String(250_000 + index * 10_000) : null,
      createdAt: legalCase.createdAt,
      updatedAt: legalCase.updatedAt,
    };
  });

  const participations = legalCases.map((legalCase, offset) => {
    const index = config.caseStart + offset;
    return {
      id: uuid(`${groupPrefix}400000`, index),
      studyId: config.studyId,
      caseId: legalCase.id,
      participantId: config.lawyerIds[index % config.lawyerIds.length],
      roleId: config.catalogId("PARTICIPATION_ROLE", "PRIMARY"),
      assignedById: config.partnerId,
      primary: true,
      reason: "Asignación sintética para pruebas de aceptación",
      startedAt: legalCase.createdAt,
    };
  });

  const supportParticipations = legalCases
    .filter((_, offset) => (config.caseStart + offset) % 4 === 0)
    .map((legalCase, offset) => {
      const index = config.caseStart + offset * 4;
      return {
        id: uuid(`${groupPrefix}410000`, index),
        studyId: config.studyId,
        caseId: legalCase.id,
        participantId: config.assistantId,
        roleId: config.catalogId("PARTICIPATION_ROLE", "SUPPORT"),
        assignedById: config.partnerId,
        primary: false,
        reason: "Apoyo sintético para pruebas de aceptación",
        startedAt: legalCase.createdAt,
      };
    });

  const relevantDates = legalCases
    .filter((_, offset) => (config.caseStart + offset) % 3 !== 0)
    .map((legalCase, offset) => {
      const index = config.caseStart + offset;
      const typeCode = DATE_TYPE_CODES[index % DATE_TYPE_CODES.length];
      return {
        id: uuid(`${groupPrefix}500000`, index),
        studyId: config.studyId,
        caseId: legalCase.id,
        typeId: config.catalogId("DATE_TYPE", typeCode),
        responsibleId: config.lawyerIds[index % config.lawyerIds.length],
        title: `Fecha ficticia ${typeCode.toLowerCase()} ${config.studyCode}-${serial(index, 3)}`,
        occursAt: dateAt(index, 0, 2027),
        timezone: "America/Santiago",
        source: "Carga sintética de aceptación",
        notes: "Dato exclusivamente ficticio.",
        createdAt: legalCase.createdAt,
        updatedAt: legalCase.updatedAt,
      };
    });

  return {
    clients,
    legalCases,
    laborData,
    participations: [...participations, ...supportParticipations],
    relevantDates,
  };
}
