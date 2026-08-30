-- AlterTable: Add duration column to site_view
ALTER TABLE "site_view" ADD COLUMN "duration" INTEGER;

-- DropIndex: Remove unique constraint on (ipHash, date) to allow per-page-view rows
DROP INDEX IF EXISTS "site_view_ipHash_date_key";
