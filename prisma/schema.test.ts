import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const schema = readFileSync("prisma/schema.prisma", "utf8");
const migration = readFileSync(
  "prisma/migrations/20261111233000_data_model_v2/migration.sql",
  "utf8",
);
const authorizationMigration = readFileSync(
  "prisma/migrations/20261125013000_client_authorization_documents/migration.sql",
  "utf8",
);
const securityMigration = readFileSync(
  "prisma/migrations/20261129153000_canonical_roles_and_global_identifiers/migration.sql",
  "utf8",
);
const passwordMigration = readFileSync(
  "prisma/migrations/20261212023000_user_password_activation/migration.sql",
  "utf8",
);
const documentVersionMigration = readFileSync(
  "prisma/migrations/20261214193000_authorization_document_version/migration.sql",
  "utf8",
);

const model = (name: string) => {
  const match = schema.match(new RegExp(`model ${name} \\{([\\s\\S]*?)\\n\\}`));
  expect(match, `No se encontró el modelo ${name}`).not.toBeNull();
  return match?.[1] ?? "";
};

describe("modelo de datos v2", () => {
  it("mantiene los antecedentes judiciales opcionales", () => {
    const legalCase = model("LegalCase");

    expect(legalCase).toMatch(/court\s+String\?/);
    expect(legalCase).toMatch(/rit\s+String\?/);
    expect(legalCase).toMatch(/judicialRole\s+String\?/);
  });

  it("ubica la fecha de despido en los datos del caso", () => {
    expect(model("LaborCaseData")).toMatch(/dismissalDate\s+DateTime\?/);
    expect(model("Client")).not.toContain("dismissalDate");
  });

  it("permite casos laborales individuales y colectivos sin campos rígidos por tipo", () => {
    const laborData = model("LaborCaseData");

    expect(laborData).toContain("collectiveOrganization");
    expect(laborData).toContain("collectiveActionType");
    expect(laborData).toContain("employerOrCounterparty");
  });

  it("modela catálogos configurables sin prioridad manual", () => {
    expect(schema).toContain("CASE_NATURE");
    expect(schema).toContain("CASE_STATUS");
    expect(schema).toContain("PARTICIPATION_ROLE");
    expect(schema).not.toContain("PRIORITY");
  });

  it("impide más de una participación principal vigente por caso", () => {
    expect(migration).toContain("case_participations_one_current_primary_per_case");
    expect(migration).toContain('WHERE "primary" = true AND "ended_at" IS NULL');
  });

  it("aplica aislamiento por estudio en las relaciones operativas", () => {
    expect(migration).toContain('FOREIGN KEY ("case_id", "study_id")');
    expect(migration).toContain('REFERENCES "legal_cases"("id", "study_id")');
    expect(migration).toContain('FOREIGN KEY ("participant_id", "study_id")');
    expect(migration).toContain('REFERENCES "users"("id", "study_id")');
  });

  it("exige una base de preproducción vacía para reemplazar el esquema", () => {
    expect(migration).toContain("requires an empty preproduction database");
    expect(migration).toContain('EXISTS (SELECT 1 FROM "legal_cases")');
  });

  it("no modela credenciales judiciales, secretos en texto plano ni archivos firmados", () => {
    expect(schema.toLowerCase()).not.toMatch(/credential|secret|file|blob|signatureimage/);
    expect(model("User")).toMatch(/passwordHash\s+String\?/);
    expect(model("User")).not.toMatch(/password\s+String/);
    expect(schema.toLowerCase()).not.toContain("ojv");
  });

  it("registra el anexo sin almacenar firma ni archivo", () => {
    const authorization = model("AuthorizationDocument");
    expect(authorization).toContain("folio");
    expect(authorization).toContain("templateVersion");
    expect(authorization).toContain("versionNumber");
    expect(authorization).toContain("archiveReference");
    expect(authorization).not.toMatch(/file|blob|signatureImage|signatureData/i);
    expect(authorizationMigration).toContain('FOREIGN KEY ("client_id", "study_id")');
    expect(documentVersionMigration).toContain("ROW_NUMBER() OVER");
    expect(documentVersionMigration).toContain(
      '"authorization_documents_client_id_study_id_version_number_key"',
    );
  });

  it("restringe perfiles canónicos e identificadores globales", () => {
    expect(securityMigration).toContain("roles_name_canonical_check");
    expect(securityMigration).toContain("users_access_identifier_canonical_check");
    expect(securityMigration).toContain("users_access_identifier_key");
    expect(model("User")).toMatch(/accessIdentifier\s+String\s+@unique/);
  });

  it("mantiene cuentas demo compatibles y exige hash para el cambio obligatorio", () => {
    expect(passwordMigration).toContain('ADD COLUMN "password_hash" TEXT');
    expect(passwordMigration).toContain(
      'ADD COLUMN "must_change_password" BOOLEAN NOT NULL DEFAULT false',
    );
    expect(passwordMigration).toContain(
      '"must_change_password" = false OR "password_hash" IS NOT NULL',
    );
  });
});
