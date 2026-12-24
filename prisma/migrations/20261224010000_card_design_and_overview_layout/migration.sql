-- Additive: a drawn design per card and the customer's own order of the overview.
ALTER TABLE "cards" ADD COLUMN "design" TEXT NOT NULL DEFAULT 'river';
ALTER TABLE "users" ADD COLUMN "overviewLayout" JSONB;

-- Cards that exist already get a design that keeps them apart at a glance.
UPDATE "cards" SET "design" = 'ink' WHERE "type" = 'CREDIT';
UPDATE "cards" SET "design" = 'mint' WHERE "virtual" = true;
