UPDATE "catalog_values"
SET
  "name" = CASE "code"
    WHEN 'DISMISSAL' THEN 'Despido'
    WHEN 'GUARDIANSHIP' THEN 'Tutela laboral'
    WHEN 'ANTI_UNION' THEN 'Práctica antisindical'
    WHEN 'COLLECTIVE' THEN 'Gestión colectiva'
    WHEN 'COLLECTION' THEN 'Cobranza laboral'
    WHEN 'OTHER' THEN 'Otra materia laboral'
    ELSE "name"
  END,
  "updated_at" = CURRENT_TIMESTAMP
WHERE "type" = 'MATTER'
  AND "code" IN (
    'DISMISSAL',
    'GUARDIANSHIP',
    'ANTI_UNION',
    'COLLECTIVE',
    'COLLECTION',
    'OTHER'
  );
