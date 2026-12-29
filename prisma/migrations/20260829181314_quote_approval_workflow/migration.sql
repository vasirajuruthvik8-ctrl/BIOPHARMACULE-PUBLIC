
-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "InquiryMessage" ADD COLUMN     "approvalStatus" "ApprovalStatus",
ADD COLUMN     "draftedByName" TEXT,
ADD COLUMN     "draftedByRole" "Role",
ADD COLUMN     "rejectionNote" TEXT,
ADD COLUMN     "reviewedAt" TIMESTAMP(3),
ADD COLUMN     "reviewedByName" TEXT,
ADD COLUMN     "reviewedByRole" "Role";

-- CreateIndex
CREATE INDEX "InquiryMessage_approvalStatus_idx" ON "InquiryMessage"("approvalStatus");

