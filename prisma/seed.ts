import { PrismaPg } from "@prisma/adapter-pg";
import { CatalogType, PrismaClient } from "../src/generated/prisma/client.ts";
import { INTERNAL_ROLE } from "../src/modules/access/internal-role.ts";
import { buildSyntheticStudyData } from "./synthetic-data.ts";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL es obligatoria para ejecutar el seed ficticio.",
  );
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const ids = {
  studyA: "10000000-0000-4000-8000-000000000001",
  studyB: "20000000-0000-4000-8000-000000000001",
  rolePartnerA: "10000000-0000-4000-8000-000000000101",
  roleLawyerA: "10000000-0000-4000-8000-000000000102",
  roleAssistantA: "10000000-0000-4000-8000-000000000103",
  roleProcuratorA: "10000000-0000-4000-8000-000000000104",
  rolePartnerB: "20000000-0000-4000-8000-000000000101",
  roleLawyerB: "20000000-0000-4000-8000-000000000102",
  roleAssistantB: "20000000-0000-4000-8000-000000000103",
  partnerA: "10000000-0000-4000-8000-000000000201",
  lawyerA: "10000000-0000-4000-8000-000000000202",
  lawyerA2: "10000000-0000-4000-8000-000000000205",
  assistantA: "10000000-0000-4000-8000-000000000203",
  procuratorA: "10000000-0000-4000-8000-000000000204",
  partnerB: "20000000-0000-4000-8000-000000000201",
  lawyerB: "20000000-0000-4000-8000-000000000202",
  assistantB: "20000000-0000-4000-8000-000000000203",
  clientA: "10000000-0000-4000-8000-000000000301",
  clientA2: "10000000-0000-4000-8000-000000000302",
  clientB: "20000000-0000-4000-8000-000000000301",
  clientB2: "20000000-0000-4000-8000-000000000302",
  clientB3: "20000000-0000-4000-8000-000000000303",
  clientB4: "20000000-0000-4000-8000-000000000304",
  clientB5: "20000000-0000-4000-8000-000000000305",
  caseA: "10000000-0000-4000-8000-000000000401",
  caseA2: "10000000-0000-4000-8000-000000000402",
  participationA: "10000000-0000-4000-8000-000000000501",
  participationA2: "10000000-0000-4000-8000-000000000502",
  caseB: "20000000-0000-4000-8000-000000000401",
  caseB2: "20000000-0000-4000-8000-000000000402",
  caseB3: "20000000-0000-4000-8000-000000000403",
  caseB4: "20000000-0000-4000-8000-000000000404",
  caseB5: "20000000-0000-4000-8000-000000000405",
  participationB: "20000000-0000-4000-8000-000000000501",
  participationB2: "20000000-0000-4000-8000-000000000502",
  participationB3: "20000000-0000-4000-8000-000000000503",
  participationB4: "20000000-0000-4000-8000-000000000504",
  participationB5: "20000000-0000-4000-8000-000000000505",
  participationBSupport: "20000000-0000-4000-8000-000000000506",
  relevantDateA: "10000000-0000-4000-8000-000000000601",
  laborDataA: "10000000-0000-4000-8000-000000000701",
};

const catalogDefinitions = [
  [CatalogType.MATTER, "DISMISSAL", "Despido ficticio"],
  [CatalogType.MATTER, "GUARDIANSHIP", "Tutela laboral ficticia"],
  [CatalogType.MATTER, "ANTI_UNION", "Práctica antisindical ficticia"],
  [CatalogType.MATTER, "COLLECTIVE", "Gestión colectiva ficticia"],
  [CatalogType.MATTER, "COLLECTION", "Cobranza laboral ficticia"],
  [CatalogType.MATTER, "OTHER", "Otra materia laboral ficticia"],
  [CatalogType.CASE_NATURE, "INDIVIDUAL", "Individual"],
  [CatalogType.CASE_NATURE, "COLLECTIVE", "Colectiva"],
  [CatalogType.CASE_STATUS, "ENTERED", "Ingresado"],
  [CatalogType.STAGE, "INTAKE", "Ingreso"],
  [CatalogType.STAGE, "CLASSIFICATION", "Clasificación"],
  [CatalogType.STAGE, "HEARING_PRE", "Comparendo"],
  [CatalogType.STAGE, "DISTRIBUTION", "Distribución"],
  [CatalogType.STAGE, "DRAFTING", "Redacción"],
  [CatalogType.STAGE, "JUDICIAL_FOLLOW_UP", "Seguimiento judicial"],
  [CatalogType.STAGE, "PREPARATORY_HEARING", "Audiencia preparatoria"],
  [CatalogType.STAGE, "TRIAL_OR_SETTLEMENT", "Juicio o conciliación"],
  [CatalogType.STAGE, "CLOSURE", "Cierre"],
  [CatalogType.PROCEDURE, "GENERAL", "Procedimiento ficticio"],
  [CatalogType.DATE_TYPE, "MANUAL_REFERENCE", "Referencia manual"],
  [CatalogType.PARTICIPATION_ROLE, "PRIMARY", "Responsable principal"],
  [CatalogType.PARTICIPATION_ROLE, "SUPPORT", "Apoyo operativo"],
  [CatalogType.DISMISSAL_GROUND, "FICTIONAL", "Causal ficticia"],
  [CatalogType.DATE_TYPE, "LABOR", "Fecha laboral"],
  [CatalogType.DATE_TYPE, "COMPARISON", "Comparendo"],
  [CatalogType.DATE_TYPE, "FILING", "Presentación"],
  [CatalogType.DATE_TYPE, "HEARING", "Audiencia"],
  [CatalogType.DATE_TYPE, "FOLLOW_UP", "Seguimiento"],
  [CatalogType.DATE_TYPE, "MANUAL_EXPIRY", "Caducidad manual"],
] as const;

function catalogId(studyPrefix: "10000000" | "20000000", index: number) {
  return `${studyPrefix}-0000-4000-8000-${String(800 + index).padStart(12, "0")}`;
}

async function seedStudy(
  studyId: string,
  studyName: string,
  prefix: "10000000" | "20000000",
) {
  await prisma.study.upsert({
    where: { id: studyId },
    update: { name: studyName, active: true },
    create: { id: studyId, name: studyName },
  });

  for (const [index, [type, code, name]] of catalogDefinitions.entries()) {
    await prisma.catalogValue.upsert({
      where: { studyId_type_code: { studyId, type, code } },
      update: { name, active: true, sortOrder: index + 1 },
      create: {
        id: catalogId(prefix, index + 1),
        studyId,
        type,
        code,
        name,
        sortOrder: index + 1,
      },
    });
  }
}

async function main() {
  await seedStudy(ids.studyA, "Estudio Ficticio A", "10000000");
  await seedStudy(ids.studyB, "Estudio Ficticio B", "20000000");

  await prisma.role.upsert({
    where: { id: ids.rolePartnerA },
    update: { name: INTERNAL_ROLE.PARTNER, active: true },
    create: { id: ids.rolePartnerA, studyId: ids.studyA, name: INTERNAL_ROLE.PARTNER },
  });
  await prisma.role.upsert({ where: { id: ids.roleAssistantA }, update: { name: INTERNAL_ROLE.ASSISTANT, active: true }, create: { id: ids.roleAssistantA, studyId: ids.studyA, name: INTERNAL_ROLE.ASSISTANT } });
  await prisma.role.upsert({ where: { id: ids.roleProcuratorA }, update: { name: INTERNAL_ROLE.PROCURATOR, active: true }, create: { id: ids.roleProcuratorA, studyId: ids.studyA, name: INTERNAL_ROLE.PROCURATOR } });
  await prisma.role.upsert({
    where: { id: ids.roleLawyerA },
    update: { name: INTERNAL_ROLE.LAWYER, active: true },
    create: { id: ids.roleLawyerA, studyId: ids.studyA, name: INTERNAL_ROLE.LAWYER },
  });
  await prisma.role.upsert({
    where: { id: ids.rolePartnerB },
    update: { name: INTERNAL_ROLE.PARTNER, active: true },
    create: { id: ids.rolePartnerB, studyId: ids.studyB, name: INTERNAL_ROLE.PARTNER },
  });
  await prisma.role.upsert({ where: { id: ids.roleLawyerB }, update: { name: INTERNAL_ROLE.LAWYER, active: true }, create: { id: ids.roleLawyerB, studyId: ids.studyB, name: INTERNAL_ROLE.LAWYER } });
  await prisma.role.upsert({ where: { id: ids.roleAssistantB }, update: { name: INTERNAL_ROLE.ASSISTANT, active: true }, create: { id: ids.roleAssistantB, studyId: ids.studyB, name: INTERNAL_ROLE.ASSISTANT } });

  await prisma.user.upsert({
    where: { id: ids.partnerA },
    update: { displayName: "Socio Ficticio A", status: "ACTIVE" },
    create: {
      id: ids.partnerA,
      studyId: ids.studyA,
      roleId: ids.rolePartnerA,
      displayName: "Socio Ficticio A",
      accessIdentifier: "socio-a@example.test",
    },
  });
  await prisma.user.upsert({
    where: { id: ids.lawyerA2 },
    update: { displayName: "Abogado Ficticio B", status: "ACTIVE" },
    create: {
      id: ids.lawyerA2,
      studyId: ids.studyA,
      roleId: ids.roleLawyerA,
      displayName: "Abogado Ficticio B",
      accessIdentifier: "abogado-b@example.test",
    },
  });
  await prisma.user.upsert({ where: { id: ids.assistantA }, update: { displayName: "Asistente Ficticio A", status: "ACTIVE" }, create: { id: ids.assistantA, studyId: ids.studyA, roleId: ids.roleAssistantA, displayName: "Asistente Ficticio A", accessIdentifier: "asistente-a@example.test" } });
  await prisma.user.upsert({ where: { id: ids.procuratorA }, update: { displayName: "Procurador Ficticio A", status: "ACTIVE" }, create: { id: ids.procuratorA, studyId: ids.studyA, roleId: ids.roleProcuratorA, displayName: "Procurador Ficticio A", accessIdentifier: "procurador-a@example.test" } });
  await prisma.user.upsert({
    where: { id: ids.lawyerA },
    update: { displayName: "Abogado Ficticio A", status: "ACTIVE" },
    create: {
      id: ids.lawyerA,
      studyId: ids.studyA,
      roleId: ids.roleLawyerA,
      displayName: "Abogado Ficticio A",
      accessIdentifier: "abogado-a@example.test",
    },
  });
  await prisma.user.upsert({
    where: { id: ids.partnerB },
    update: { displayName: "Socio Ficticio B", status: "ACTIVE" },
    create: {
      id: ids.partnerB,
      studyId: ids.studyB,
      roleId: ids.rolePartnerB,
      displayName: "Socio Ficticio B",
      accessIdentifier: "socio-b@example.test",
    },
  });
  await prisma.user.upsert({
    where: { id: ids.lawyerB },
    update: { displayName: "Abogado Ficticio Estudio B", status: "ACTIVE" },
    create: {
      id: ids.lawyerB,
      studyId: ids.studyB,
      roleId: ids.roleLawyerB,
      displayName: "Abogado Ficticio Estudio B",
      accessIdentifier: "abogado-estudio-b@example.test",
    },
  });
  await prisma.user.upsert({
    where: { id: ids.assistantB },
    update: { displayName: "Asistente Ficticio Estudio B", status: "ACTIVE" },
    create: {
      id: ids.assistantB,
      studyId: ids.studyB,
      roleId: ids.roleAssistantB,
      displayName: "Asistente Ficticio Estudio B",
      accessIdentifier: "asistente-estudio-b@example.test",
    },
  });

  await prisma.client.upsert({
    where: { id: ids.clientA },
    update: { displayName: "Cliente Ficticio 01", rutNormalized: "111111111" },
    create: {
      id: ids.clientA,
      studyId: ids.studyA,
      displayName: "Cliente Ficticio 01",
      rutNormalized: "111111111",
      phone: "+56900000001",
      email: "cliente01@example.test",
      originMatter: "Consulta ficticia",
    },
  });
  await prisma.client.upsert({
    where: { id: ids.clientA2 },
    update: { displayName: "Cliente Ficticio 03", rutNormalized: "333333333" },
    create: {
      id: ids.clientA2,
      studyId: ids.studyA,
      displayName: "Cliente Ficticio 03",
      rutNormalized: "333333333",
      phone: "+56900000003",
      email: "cliente03@example.test",
      originMatter: "Consulta ficticia independiente",
    },
  });
  await prisma.client.upsert({
    where: { id: ids.clientB },
    update: { displayName: "Cliente Ficticio B — Aurora", rutNormalized: "222222222" },
    create: {
      id: ids.clientB,
      studyId: ids.studyB,
      displayName: "Cliente Ficticio B — Aurora",
      rutNormalized: "222222222",
      phone: "+56900000002",
      email: "cliente02@example.test",
      originMatter: "Despido ficticio — Estudio B",
    },
  });
  const clientsB = [
    { id: ids.clientB2, name: "Cliente Ficticio B — Boreal", rut: "444444444", phone: "+56900000044", email: "boreal@example.test", origin: "Tutela laboral ficticia — Estudio B" },
    { id: ids.clientB3, name: "Cliente Ficticio B — Cobalto", rut: "555555555", phone: "+56900000055", email: "cobalto@example.test", origin: "Cobranza laboral ficticia — Estudio B" },
    { id: ids.clientB4, name: "Cliente Ficticio B — Delta", rut: "666666666", phone: "+56900000066", email: "delta@example.test", origin: "Práctica antisindical ficticia — Estudio B" },
    { id: ids.clientB5, name: "Cliente Ficticio B — Faro", rut: "777777777", phone: "+56900000077", email: "faro@example.test", origin: "Gestión colectiva ficticia — Estudio B" },
  ];
  for (const client of clientsB) {
    await prisma.client.upsert({
      where: { id: client.id },
      update: { displayName: client.name, rutNormalized: client.rut, phone: client.phone, email: client.email, originMatter: client.origin },
      create: { id: client.id, studyId: ids.studyB, displayName: client.name, rutNormalized: client.rut, phone: client.phone, email: client.email, originMatter: client.origin },
    });
  }

  const catalogsA = await prisma.catalogValue.findMany({
    where: { studyId: ids.studyA },
  });
  const value = (type: CatalogType, code: string) => {
    const result = catalogsA.find(
      (item) => item.type === type && item.code === code,
    );
    if (!result) throw new Error(`Catálogo ficticio ausente: ${type}/${code}`);
    return result.id;
  };
  const catalogsB = await prisma.catalogValue.findMany({
    where: { studyId: ids.studyB },
  });
  const valueB = (type: CatalogType, code: string) => {
    const result = catalogsB.find(
      (item) => item.type === type && item.code === code,
    );
    if (!result) throw new Error(`Catálogo ficticio B ausente: ${type}/${code}`);
    return result.id;
  };

  await prisma.legalCase.upsert({
    where: { id: ids.caseA },
    update: { title: "Caso laboral ficticio 01" },
    create: {
      id: ids.caseA,
      studyId: ids.studyA,
      clientId: ids.clientA,
      matterId: value(CatalogType.MATTER, "DISMISSAL"),
      natureId: value(CatalogType.CASE_NATURE, "INDIVIDUAL"),
      statusId: value(CatalogType.CASE_STATUS, "ENTERED"),
      stageId: value(CatalogType.STAGE, "INTAKE"),
      internalCode: "CASO-FICTICIO-001",
      title: "Caso laboral ficticio 01",
      lifecycleStatus: "ACTIVE",
    },
  });

  await prisma.laborCaseData.upsert({
    where: { caseId_studyId: { caseId: ids.caseA, studyId: ids.studyA } },
    update: { employerOrCounterparty: "Empresa Ficticia 01" },
    create: {
      id: ids.laborDataA,
      studyId: ids.studyA,
      caseId: ids.caseA,
      employerOrCounterparty: "Empresa Ficticia 01",
      employmentStartDate: new Date("2025-01-02T00:00:00.000Z"),
      dismissalDate: new Date("2026-10-01T00:00:00.000Z"),
      dismissalGroundId: value(CatalogType.DISMISSAL_GROUND, "FICTIONAL"),
      amount: "100000.00",
    },
  });

  await prisma.caseParticipation.upsert({
    where: { id: ids.participationA },
    update: { endedAt: null, primary: true },
    create: {
      id: ids.participationA,
      studyId: ids.studyA,
      caseId: ids.caseA,
      participantId: ids.lawyerA,
      roleId: value(CatalogType.PARTICIPATION_ROLE, "PRIMARY"),
      assignedById: ids.partnerA,
      primary: true,
      reason: "Asignación ficticia inicial",
    },
  });

  await prisma.legalCase.upsert({
    where: { id: ids.caseA2 },
    update: { title: "Caso laboral ficticio 02" },
    create: {
      id: ids.caseA2,
      studyId: ids.studyA,
      clientId: ids.clientA2,
      matterId: value(CatalogType.MATTER, "COLLECTION"),
      natureId: value(CatalogType.CASE_NATURE, "INDIVIDUAL"),
      statusId: value(CatalogType.CASE_STATUS, "ENTERED"),
      stageId: value(CatalogType.STAGE, "DRAFTING"),
      internalCode: "CASO-FICTICIO-002",
      title: "Caso laboral ficticio 02",
      lifecycleStatus: "ACTIVE",
    },
  });
  await prisma.caseParticipation.upsert({
    where: { id: ids.participationA2 },
    update: { endedAt: null, primary: true, participantId: ids.lawyerA2 },
    create: {
      id: ids.participationA2,
      studyId: ids.studyA,
      caseId: ids.caseA2,
      participantId: ids.lawyerA2,
      roleId: value(CatalogType.PARTICIPATION_ROLE, "PRIMARY"),
      assignedById: ids.partnerA,
      primary: true,
      reason: "Asignación ficticia independiente",
    },
  });

  await prisma.relevantDate.upsert({
    where: { id: ids.relevantDateA },
    update: { title: "Referencia manual ficticia" },
    create: {
      id: ids.relevantDateA,
      studyId: ids.studyA,
      caseId: ids.caseA,
      typeId: value(CatalogType.DATE_TYPE, "MANUAL_REFERENCE"),
      responsibleId: ids.lawyerA,
      title: "Referencia manual ficticia",
      occursAt: new Date("2026-12-01T12:00:00.000Z"),
      source: "Ingreso manual ficticio",
    },
  });

  const casesB = [
    { id: ids.caseB, participationId: ids.participationB, clientId: ids.clientB, code: "CASO-B-AURORA-001", title: "Despido Aurora — Estudio B", matter: "DISMISSAL", nature: "INDIVIDUAL", stage: "INTAKE" },
    { id: ids.caseB2, participationId: ids.participationB2, clientId: ids.clientB2, code: "CASO-B-BOREAL-002", title: "Tutela Boreal — Estudio B", matter: "GUARDIANSHIP", nature: "INDIVIDUAL", stage: "CLASSIFICATION" },
    { id: ids.caseB3, participationId: ids.participationB3, clientId: ids.clientB3, code: "CASO-B-COBALTO-003", title: "Cobranza Cobalto — Estudio B", matter: "COLLECTION", nature: "INDIVIDUAL", stage: "DRAFTING" },
    { id: ids.caseB4, participationId: ids.participationB4, clientId: ids.clientB4, code: "CASO-B-DELTA-004", title: "Práctica antisindical Delta — Estudio B", matter: "ANTI_UNION", nature: "COLLECTIVE", stage: "JUDICIAL_FOLLOW_UP" },
    { id: ids.caseB5, participationId: ids.participationB5, clientId: ids.clientB5, code: "CASO-B-FARO-005", title: "Gestión colectiva Faro — Estudio B", matter: "COLLECTIVE", nature: "COLLECTIVE", stage: "TRIAL_OR_SETTLEMENT" },
  ] as const;
  for (const legalCase of casesB) {
    await prisma.legalCase.upsert({
      where: { id: legalCase.id },
      update: { internalCode: legalCase.code, title: legalCase.title, matterId: valueB(CatalogType.MATTER, legalCase.matter), natureId: valueB(CatalogType.CASE_NATURE, legalCase.nature), stageId: valueB(CatalogType.STAGE, legalCase.stage) },
      create: {
        id: legalCase.id,
        studyId: ids.studyB,
        clientId: legalCase.clientId,
        matterId: valueB(CatalogType.MATTER, legalCase.matter),
        natureId: valueB(CatalogType.CASE_NATURE, legalCase.nature),
        statusId: valueB(CatalogType.CASE_STATUS, "ENTERED"),
        stageId: valueB(CatalogType.STAGE, legalCase.stage),
        internalCode: legalCase.code,
        title: legalCase.title,
        lifecycleStatus: "ACTIVE",
      },
    });
    await prisma.caseParticipation.upsert({
      where: { id: legalCase.participationId },
      update: { endedAt: null, primary: true, participantId: ids.lawyerB },
      create: {
        id: legalCase.participationId,
        studyId: ids.studyB,
        caseId: legalCase.id,
        participantId: ids.lawyerB,
        roleId: valueB(CatalogType.PARTICIPATION_ROLE, "PRIMARY"),
        assignedById: ids.partnerB,
        primary: true,
        reason: "Asignación ficticia para demostración del Estudio B",
      },
    });
  }
  await prisma.caseParticipation.upsert({
    where: { id: ids.participationBSupport },
    update: { endedAt: null, primary: false, participantId: ids.assistantB },
    create: {
      id: ids.participationBSupport,
      studyId: ids.studyB,
      caseId: ids.caseB5,
      participantId: ids.assistantB,
      roleId: valueB(CatalogType.PARTICIPATION_ROLE, "SUPPORT"),
      assignedById: ids.partnerB,
      primary: false,
      reason: "Apoyo ficticio para demostración del Estudio B",
    },
  });

  const catalogIdFor = (
    catalogs: typeof catalogsA,
    type: string,
    code: string,
  ) => {
    const result = catalogs.find((item) => item.type === type && item.code === code);
    if (!result) throw new Error(`Catálogo sintético ausente: ${type}/${code}`);
    return result.id;
  };

  const syntheticStudies = [
    buildSyntheticStudyData({
      studyIndex: 1,
      studyId: ids.studyA,
      studyCode: "A",
      clientCount: 248,
      caseCount: 248,
      clientStart: 3,
      caseStart: 3,
      partnerId: ids.partnerA,
      lawyerIds: [ids.lawyerA, ids.lawyerA2],
      assistantId: ids.assistantA,
      catalogId: (type, code) => catalogIdFor(catalogsA, type, code),
    }),
    buildSyntheticStudyData({
      studyIndex: 2,
      studyId: ids.studyB,
      studyCode: "B",
      clientCount: 245,
      caseCount: 245,
      clientStart: 6,
      caseStart: 6,
      partnerId: ids.partnerB,
      lawyerIds: [ids.lawyerB],
      assistantId: ids.assistantB,
      catalogId: (type, code) => catalogIdFor(catalogsB, type, code),
    }),
  ];

  for (const synthetic of syntheticStudies) {
    await prisma.client.createMany({ data: synthetic.clients, skipDuplicates: true });
    await prisma.legalCase.createMany({ data: synthetic.legalCases, skipDuplicates: true });
    await prisma.laborCaseData.createMany({ data: synthetic.laborData, skipDuplicates: true });
    await prisma.caseParticipation.createMany({ data: synthetic.participations, skipDuplicates: true });
    await prisma.relevantDate.createMany({ data: synthetic.relevantDates, skipDuplicates: true });
  }
}

main()
  .then(() => {
    console.info("Seed ficticio aplicado correctamente.");
  })
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
