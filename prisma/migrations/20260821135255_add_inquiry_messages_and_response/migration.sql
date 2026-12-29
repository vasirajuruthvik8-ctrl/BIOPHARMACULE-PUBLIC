-- CreateEnum
CREATE TYPE "InquiryCustomerResponse" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED');

-- CreateEnum
CREATE TYPE "MessageSender" AS ENUM ('ADMIN', 'CUSTOMER');

-- AlterTable
ALTER TABLE "Inquiry" ADD COLUMN     "customerResponse" "InquiryCustomerResponse" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "guestAccessToken" TEXT;

-- CreateTable
CREATE TABLE "InquiryMessage" (
    "id" TEXT NOT NULL,
    "inquiryId" TEXT NOT NULL,
    "sender" "MessageSender" NOT NULL,
    "senderName" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InquiryMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "InquiryMessage_inquiryId_idx" ON "InquiryMessage"("inquiryId");

-- CreateIndex
CREATE UNIQUE INDEX "Inquiry_guestAccessToken_key" ON "Inquiry"("guestAccessToken");

-- AddForeignKey
ALTER TABLE "InquiryMessage" ADD CONSTRAINT "InquiryMessage_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "Inquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

