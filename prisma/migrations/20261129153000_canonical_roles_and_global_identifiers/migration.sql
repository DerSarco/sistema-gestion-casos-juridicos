-- Canoniza los cuatro perfiles autorizados antes de restringir el catálogo.
UPDATE "roles"
SET "name" = CASE lower(btrim("name"))
  WHEN 'socio' THEN 'Socio'
  WHEN 'abogado' THEN 'Abogado'
  WHEN 'asistente' THEN 'Asistente'
  WHEN 'procurador' THEN 'Procurador'
  ELSE "name"
END;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "roles"
    WHERE "name" NOT IN ('Socio', 'Abogado', 'Asistente', 'Procurador')
  ) THEN
    RAISE EXCEPTION 'Existen perfiles internos fuera del catálogo canónico';
  END IF;
END $$;

ALTER TABLE "roles"
  ADD CONSTRAINT "roles_name_canonical_check"
  CHECK ("name" IN ('Socio', 'Abogado', 'Asistente', 'Procurador'));

-- El acceso no solicita estudio; por eso el identificador debe ser global y
-- canónico para impedir una selección ambigua entre tenants.
UPDATE "users"
SET "access_identifier" = lower(btrim("access_identifier"));

DO $$
BEGIN
  IF EXISTS (
    SELECT "access_identifier"
    FROM "users"
    GROUP BY "access_identifier"
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Existen identificadores de acceso duplicados entre estudios';
  END IF;
END $$;

ALTER TABLE "users"
  ADD CONSTRAINT "users_access_identifier_canonical_check"
  CHECK (
    "access_identifier" = lower(btrim("access_identifier"))
    AND length("access_identifier") > 0
  );

CREATE UNIQUE INDEX "users_access_identifier_key"
  ON "users"("access_identifier");
