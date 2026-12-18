import assert from "node:assert/strict";
import { after, test } from "node:test";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL es obligatoria para las pruebas PostgreSQL.");
}

const pool = new Pool({ connectionString });

after(async () => {
  await pool.end();
});

async function expectDatabaseError(sql: string, code: string) {
  try {
    await pool.query(sql);
    assert.fail(`La operación debía fallar con PostgreSQL ${code}.`);
  } catch (error) {
    assert.equal((error as { code?: string }).code, code);
  }
}

test("las migraciones y el seed idempotente crean solo datos ficticios", async () => {
  const counts = await pool.query<{
    studies: number;
    clients: number;
    cases: number;
    participations: number;
  }>(`
    SELECT
      (SELECT count(*)::int FROM studies) AS studies,
      (SELECT count(*)::int FROM clients) AS clients,
      (SELECT count(*)::int FROM legal_cases) AS cases,
      (SELECT count(*)::int FROM case_participations) AS participations
  `);

  assert.deepEqual(counts.rows[0], {
    studies: 2,
    clients: 500,
    cases: 500,
    participations: 624,
  });

  const clients = await pool.query<{
    display_name: string;
    rut_normalized: string;
    email: string;
  }>("SELECT display_name, rut_normalized, email FROM clients");

  for (const client of clients.rows) {
    assert.match(client.display_name, /Ficticio/);
    assert.match(client.rut_normalized, /^\d{9}$/);
    assert.match(client.email, /@example\.test$/);
  }
});

test("cada estudio conserva usuarios, clientes y casos ficticios separados", async () => {
  const result = await pool.query<{
    study_id: string;
    users: number;
    clients: number;
    cases: number;
  }>(`
    SELECT s.id AS study_id,
      (SELECT count(*)::int FROM users u WHERE u.study_id = s.id) AS users,
      (SELECT count(*)::int FROM clients c WHERE c.study_id = s.id) AS clients,
      (SELECT count(*)::int FROM legal_cases lc WHERE lc.study_id = s.id) AS cases
    FROM studies s
    ORDER BY s.id
  `);

  assert.deepEqual(result.rows, [
    {
      study_id: "10000000-0000-4000-8000-000000000001",
      users: 5,
      clients: 250,
      cases: 250,
    },
    {
      study_id: "20000000-0000-4000-8000-000000000001",
      users: 3,
      clients: 250,
      cases: 250,
    },
  ]);
});

test("las cuentas demo conservan credenciales externas sin forzar un cambio", async () => {
  const result = await pool.query<{
    total: number;
    without_hash: number;
    pending_change: number;
  }>(`
    SELECT
      count(*)::int AS total,
      count(*) FILTER (WHERE password_hash IS NULL)::int AS without_hash,
      count(*) FILTER (WHERE must_change_password = true)::int AS pending_change
    FROM users
  `);

  assert.deepEqual(result.rows[0], {
    total: 8,
    without_hash: 8,
    pending_change: 0,
  });
});

test("la base exige un hash para una contraseña temporal pendiente", async () => {
  await expectDatabaseError(
    `
      UPDATE users
      SET must_change_password = true
      WHERE id = '10000000-0000-4000-8000-000000000202'
    `,
    "23514",
  );
});

test("la persistencia rechaza roles desconocidos e identificadores ambiguos", async () => {
  await expectDatabaseError(
    `
      INSERT INTO roles (id, study_id, name, active, created_at, updated_at)
      VALUES (
        '30000000-0000-4000-8000-000000000101',
        '10000000-0000-4000-8000-000000000001',
        'Administrador', true, now(), now()
      )
    `,
    "23514",
  );

  await expectDatabaseError(
    `
      INSERT INTO users (
        id, study_id, role_id, display_name, access_identifier, status,
        created_at, updated_at
      ) VALUES (
        '30000000-0000-4000-8000-000000000201',
        '20000000-0000-4000-8000-000000000001',
        '20000000-0000-4000-8000-000000000101',
        'Usuario Ficticio Duplicado', 'socio-a@example.test', 'ACTIVE',
        now(), now()
      )
    `,
    "23505",
  );
});

test("las relaciones compuestas impiden cruzar estudios", async () => {
  await expectDatabaseError(
    `
      INSERT INTO legal_cases (
        id, study_id, client_id, matter_id, nature_id, status_id, stage_id,
        internal_code, title, lifecycle_status, created_at, updated_at
      )
      SELECT
        '30000000-0000-4000-8000-000000000001',
        '10000000-0000-4000-8000-000000000001',
        '20000000-0000-4000-8000-000000000301',
        (SELECT id FROM catalog_values WHERE study_id = '10000000-0000-4000-8000-000000000001' AND type = 'MATTER' LIMIT 1),
        (SELECT id FROM catalog_values WHERE study_id = '10000000-0000-4000-8000-000000000001' AND type = 'CASE_NATURE' LIMIT 1),
        (SELECT id FROM catalog_values WHERE study_id = '10000000-0000-4000-8000-000000000001' AND type = 'CASE_STATUS' LIMIT 1),
        (SELECT id FROM catalog_values WHERE study_id = '10000000-0000-4000-8000-000000000001' AND type = 'STAGE' LIMIT 1),
        'CRUCE-INVALIDO', 'Cruce inválido', 'ACTIVE', now(), now()
    `,
    "23503",
  );

  const result = await pool.query<{ count: number }>(
    "SELECT count(*)::int AS count FROM legal_cases",
  );
  assert.equal(result.rows[0]?.count, 500);
});

test("la carga sintética cubre materias, etapas y fechas en ambos estudios", async () => {
  const result = await pool.query<{
    study_id: string;
    matters: number;
    stages: number;
    responsible_cases: number;
    relevant_dates: number;
  }>(`
    SELECT s.id AS study_id,
      (SELECT count(DISTINCT lc.matter_id)::int FROM legal_cases lc WHERE lc.study_id = s.id) AS matters,
      (SELECT count(DISTINCT lc.stage_id)::int FROM legal_cases lc WHERE lc.study_id = s.id) AS stages,
      (SELECT count(DISTINCT cp.case_id)::int FROM case_participations cp WHERE cp.study_id = s.id AND cp.primary = true AND cp.ended_at IS NULL) AS responsible_cases,
      (SELECT count(*)::int FROM relevant_dates rd WHERE rd.study_id = s.id) AS relevant_dates
    FROM studies s
    ORDER BY s.id
  `);

  for (const study of result.rows) {
    assert.equal(study.matters, 6);
    assert.equal(study.stages, 9);
    assert.equal(study.responsible_cases, 250);
    assert.ok(study.relevant_dates >= 160);
  }
});

test("el catálogo presenta materias jurídicas sin marcas de datos de prueba", async () => {
  const result = await pool.query<{ code: string; name: string }>(`
    SELECT DISTINCT code, name
    FROM catalog_values
    WHERE type = 'MATTER'
    ORDER BY code
  `);

  assert.deepEqual(result.rows, [
    { code: "ANTI_UNION", name: "Práctica antisindical" },
    { code: "COLLECTION", name: "Cobranza laboral" },
    { code: "COLLECTIVE", name: "Gestión colectiva" },
    { code: "DISMISSAL", name: "Despido" },
    { code: "GUARDIANSHIP", name: "Tutela laboral" },
    { code: "OTHER", name: "Otra materia laboral" },
  ]);
});

test("la carga sintética no contiene correos reales ni RUT válidos", async () => {
  const clients = await pool.query<{
    display_name: string;
    rut_normalized: string;
    email: string | null;
  }>("SELECT display_name, rut_normalized, email FROM clients");

  const verifier = (body: string) => {
    let sum = 0;
    let multiplier = 2;
    for (const digit of [...body].reverse()) {
      sum += Number(digit) * multiplier;
      multiplier = multiplier === 7 ? 2 : multiplier + 1;
    }
    const expected = 11 - (sum % 11);
    return expected === 11 ? "0" : expected === 10 ? "K" : String(expected);
  };

  for (const client of clients.rows) {
    assert.match(client.display_name, /Ficticio/);
    assert.match(client.email ?? "", /@example\.test$/);
    if (client.display_name.includes("A-") || client.display_name.includes("B-")) {
      assert.notEqual(client.rut_normalized.at(-1), verifier(client.rut_normalized.slice(0, -1)));
    }
  }
});

test("solo permite un responsable principal vigente por caso", async () => {
  await expectDatabaseError(
    `
      INSERT INTO case_participations (
        id, study_id, case_id, participant_id, role_id, assigned_by_id,
        started_at, "primary"
      )
      SELECT
        '30000000-0000-4000-8000-000000000002',
        '10000000-0000-4000-8000-000000000001',
        '10000000-0000-4000-8000-000000000401',
        '10000000-0000-4000-8000-000000000201',
        id,
        '10000000-0000-4000-8000-000000000201',
        now(), true
      FROM catalog_values
      WHERE study_id = '10000000-0000-4000-8000-000000000001'
        AND type = 'PARTICIPATION_ROLE'
        AND code = 'PRIMARY'
    `,
    "23505",
  );
});

test("valida montos y periodos laborales", async () => {
  await expectDatabaseError(
    "UPDATE labor_case_data SET amount = -1 WHERE id = '10000000-0000-4000-8000-000000000701'",
    "23514",
  );
  await expectDatabaseError(
    `
      UPDATE labor_case_data
      SET employment_start_date = DATE '2026-11-01', dismissal_date = DATE '2026-10-01'
      WHERE id = '10000000-0000-4000-8000-000000000701'
    `,
    "23514",
  );
});

test("exige metadatos completos para cambios de ciclo de vida", async () => {
  await expectDatabaseError(
    `
      UPDATE clients
      SET status = 'INACTIVE', status_changed_at = now()
      WHERE id = '10000000-0000-4000-8000-000000000301'
    `,
    "23514",
  );

  await pool.query(`
    UPDATE clients
    SET status = 'INACTIVE',
        status_changed_at = now(),
        status_changed_by_id = '10000000-0000-4000-8000-000000000201',
        status_reason = 'Desactivación ficticia de prueba'
    WHERE id = '10000000-0000-4000-8000-000000000301'
  `);
  await pool.query(`
    UPDATE clients
    SET status = 'ACTIVE',
        status_changed_at = now(),
        status_changed_by_id = '10000000-0000-4000-8000-000000000201',
        status_reason = 'Reactivación ficticia de prueba'
    WHERE id = '10000000-0000-4000-8000-000000000301'
  `);

  await pool.query(`
    UPDATE legal_cases
    SET lifecycle_status = 'ARCHIVED',
        lifecycle_changed_at = now(),
        lifecycle_changed_by_id = '10000000-0000-4000-8000-000000000201',
        lifecycle_reason = 'Archivo ficticio de prueba'
    WHERE id = '10000000-0000-4000-8000-000000000401'
  `);
  await pool.query(`
    UPDATE legal_cases
    SET lifecycle_status = 'ACTIVE',
        lifecycle_changed_at = now(),
        lifecycle_changed_by_id = '10000000-0000-4000-8000-000000000201',
        lifecycle_reason = 'Reapertura ficticia de prueba'
    WHERE id = '10000000-0000-4000-8000-000000000401'
  `);

  const lifecycle = await pool.query<{
    client_status: string;
    case_status: string;
  }>(`
    SELECT
      (SELECT status::text FROM clients WHERE id = '10000000-0000-4000-8000-000000000301') AS client_status,
      (SELECT lifecycle_status::text FROM legal_cases WHERE id = '10000000-0000-4000-8000-000000000401') AS case_status
  `);
  assert.deepEqual(lifecycle.rows[0], {
    client_status: "ACTIVE",
    case_status: "ACTIVE",
  });
});

test("conserva antecedentes judiciales opcionales y fechas manuales", async () => {
  const result = await pool.query<{
    court: string | null;
    rit: string | null;
    judicial_role: string | null;
    manual_dates: number;
  }>(`
    SELECT court, rit, judicial_role,
      (SELECT count(*)::int FROM relevant_dates WHERE case_id = legal_cases.id) AS manual_dates
    FROM legal_cases
    WHERE id = '10000000-0000-4000-8000-000000000401'
  `);

  assert.deepEqual(result.rows[0], {
    court: null,
    rit: null,
    judicial_role: null,
    manual_dates: 1,
  });
});

test("la integridad referencial evita eliminar un cliente con casos", async () => {
  await expectDatabaseError(
    "DELETE FROM clients WHERE id = '10000000-0000-4000-8000-000000000301'",
    "23503",
  );
});
