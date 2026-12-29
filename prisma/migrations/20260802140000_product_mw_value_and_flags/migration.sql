-- AlterTable
ALTER TABLE "Product" ADD COLUMN "molecularWeightValue" DOUBLE PRECISION;

-- CreateIndex
CREATE INDEX "Product_molecularWeightValue_idx" ON "Product"("molecularWeightValue");
