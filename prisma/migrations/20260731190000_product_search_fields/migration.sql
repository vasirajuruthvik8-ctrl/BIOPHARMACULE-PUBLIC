-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "keywords" TEXT,
ADD COLUMN     "productCode" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Product_productCode_key" ON "Product"("productCode");

-- CreateIndex
CREATE INDEX "Product_name_idx" ON "Product"("name");

-- CreateIndex
CREATE INDEX "Product_casNumber_idx" ON "Product"("casNumber");
