-- AlterTable: replace single-shot payment fields with a totalAmount, moving
-- individual payments to their own table (see below).
ALTER TABLE "Inquiry" DROP COLUMN "amountPaid",
DROP COLUMN "paymentDate",
DROP COLUMN "paymentNote",
DROP COLUMN "paymentStatus",
ADD COLUMN     "totalAmount" DOUBLE PRECISION;

-- DropEnum
DROP TYPE "PaymentStatus";

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "inquiryId" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "note" TEXT,
    "paidAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "Inquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
