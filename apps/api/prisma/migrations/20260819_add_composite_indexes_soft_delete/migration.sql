-- CreateIndex: Composite indexes for performance
CREATE INDEX "Event_status_date_idx" ON "Event"("status", "date");
CREATE INDEX "Event_organizerId_status_idx" ON "Event"("organizerId", "status");
CREATE INDEX "Order_userId_createdAt_idx" ON "Order"("userId", "createdAt");
CREATE INDEX "Order_eventId_status_idx" ON "Order"("eventId", "status");
CREATE INDEX "TicketType_eventId_isActive_idx" ON "TicketType"("eventId", "isActive");
CREATE INDEX "UserSession_userId_revokedAt_idx" ON "UserSession"("userId", "revokedAt");
CREATE UNIQUE INDEX "UserSession_userId_refreshTokenHash_key" ON "UserSession"("userId", "refreshTokenHash");

-- CreateIndex: Soft delete indexes
ALTER TABLE "User" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "Event" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "Order" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "TicketType" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "UserSession" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "Coupon" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "Venue" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "Category" ADD COLUMN "deletedAt" TIMESTAMP(3);

CREATE INDEX "User_deletedAt_idx" ON "User"("deletedAt");
CREATE INDEX "Event_deletedAt_idx" ON "Event"("deletedAt");
CREATE INDEX "Order_deletedAt_idx" ON "Order"("deletedAt");
CREATE INDEX "TicketType_deletedAt_idx" ON "TicketType"("deletedAt");
CREATE INDEX "UserSession_deletedAt_idx" ON "UserSession"("deletedAt");
CREATE INDEX "Coupon_deletedAt_idx" ON "Coupon"("deletedAt");
CREATE INDEX "Venue_deletedAt_idx" ON "Venue"("deletedAt");
CREATE INDEX "Category_deletedAt_idx" ON "Category"("deletedAt");
