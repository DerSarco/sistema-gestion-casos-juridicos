-- Preserve legacy demonstration accounts without individual credentials while
-- requiring every newly activated temporary credential to store only a hash.
ALTER TABLE "users"
  ADD COLUMN "password_hash" TEXT,
  ADD COLUMN "must_change_password" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "users"
  ADD CONSTRAINT "users_password_change_requires_hash_check"
  CHECK ("must_change_password" = false OR "password_hash" IS NOT NULL);
