ALTER TABLE "authorization_documents"
  ADD COLUMN "version_number" INTEGER;

WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY client_id, study_id
      ORDER BY created_at ASC, id ASC
    ) AS version_number
  FROM "authorization_documents"
)
UPDATE "authorization_documents" AS document
SET "version_number" = ranked.version_number
FROM ranked
WHERE document.id = ranked.id;

ALTER TABLE "authorization_documents"
  ALTER COLUMN "version_number" SET NOT NULL;

CREATE UNIQUE INDEX "authorization_documents_client_id_study_id_version_number_key"
  ON "authorization_documents"("client_id", "study_id", "version_number");
