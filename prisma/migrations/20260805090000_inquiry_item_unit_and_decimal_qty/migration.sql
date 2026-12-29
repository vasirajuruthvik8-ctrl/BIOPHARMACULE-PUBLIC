-- CreateEnum
CREATE TYPE "UnitOfMeasure" AS ENUM ('KG', 'G', 'MG');

-- AlterTable: allow fractional quantities (e.g. 2.5 kg)
ALTER TABLE "InquiryItem" ALTER COLUMN "quantity" TYPE DOUBLE PRECISION;

-- AlterTable: add unit of measure, defaulting existing rows to KG
ALTER TABLE "InquiryItem" ADD COLUMN "unit" "UnitOfMeasure" NOT NULL DEFAULT 'KG';
