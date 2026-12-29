-- Records an admin's review note when the same email has submitted inquiries
-- under more than one company name.
ALTER TABLE "Inquiry" ADD COLUMN "companyFlagNote" TEXT,
                       ADD COLUMN "companyFlagResolvedAt" TIMESTAMP(3),
                       ADD COLUMN "companyFlagResolvedBy" TEXT;
