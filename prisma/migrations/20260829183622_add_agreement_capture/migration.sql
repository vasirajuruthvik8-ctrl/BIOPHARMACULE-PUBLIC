
-- AlterTable
ALTER TABLE "Inquiry" ADD COLUMN     "agreementAcceptedAt" TIMESTAMP(3),
ADD COLUMN     "agreementAcceptedByName" TEXT,
ADD COLUMN     "agreementAcceptedIp" TEXT,
ADD COLUMN     "agreementQuoteReference" TEXT,
ADD COLUMN     "agreementQuotedAmount" DOUBLE PRECISION,
ADD COLUMN     "agreementTerms" TEXT;

