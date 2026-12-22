-- AlterTable
ALTER TABLE "payment_requests" ADD COLUMN     "payerId" TEXT;

-- CreateIndex
CREATE INDEX "payment_requests_payerId_status_idx" ON "payment_requests"("payerId", "status");
