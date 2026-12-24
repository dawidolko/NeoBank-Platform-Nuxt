-- Additive: marks the seeded people whose sign-in is public, so the server can limit what they may see and change.
ALTER TABLE "users" ADD COLUMN "demo" BOOLEAN NOT NULL DEFAULT false;

-- The seed does not run on every start in production, so the known accounts are marked here as well.
UPDATE "users" SET "demo" = true WHERE "email" IN (
  'admin@neobank.dev',
  'anna.kowalska@example.com',
  'piotr.zielinski@example.com',
  'marta.lewandowska@example.com',
  'tomasz.wojcik@example.com'
);
