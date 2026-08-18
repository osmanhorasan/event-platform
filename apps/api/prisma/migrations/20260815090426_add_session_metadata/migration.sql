-- AlterTable
ALTER TABLE "public"."UserSession" ADD COLUMN     "deviceName" TEXT,
ADD COLUMN     "ipAddress" TEXT,
ADD COLUMN     "lastUsedAt" TIMESTAMP(3),
ADD COLUMN     "userAgent" TEXT;

-- CreateIndex
CREATE INDEX "UserSession_revokedAt_idx" ON "public"."UserSession"("revokedAt");
