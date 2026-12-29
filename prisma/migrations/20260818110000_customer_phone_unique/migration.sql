-- Prevent two customer accounts from sharing a phone number. Postgres unique
-- constraints allow multiple NULLs, so customers who leave phone blank are unaffected.
CREATE UNIQUE INDEX "Customer_phone_key" ON "Customer"("phone");
