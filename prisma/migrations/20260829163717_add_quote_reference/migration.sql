
-- AlterTable
ALTER TABLE "InquiryMessage" ADD COLUMN     "quoteReference" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "InquiryMessage_quoteReference_key" ON "InquiryMessage"("quoteReference");

