-- CreateEnum
CREATE TYPE "EventHallAvailabilityStatus" AS ENUM ('AVAILABLE', 'MAINTENANCE', 'CLOSED');

-- CreateTable
CREATE TABLE "EventHall" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "supportedEventTypes" "EventType"[],
    "facilities" TEXT[],
    "images" TEXT[],
    "pricing" JSONB DEFAULT '{}',
    "availabilityStatus" "EventHallAvailabilityStatus" NOT NULL DEFAULT 'AVAILABLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventHall_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EventHall_hotelId_idx" ON "EventHall"("hotelId");

-- CreateIndex
CREATE INDEX "EventHall_availabilityStatus_idx" ON "EventHall"("availabilityStatus");

-- CreateIndex
CREATE UNIQUE INDEX "EventHall_hotelId_slug_key" ON "EventHall"("hotelId", "slug");

-- AddForeignKey
ALTER TABLE "EventHall" ADD CONSTRAINT "EventHall_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Event" ADD CONSTRAINT "Event_hallId_fkey" FOREIGN KEY ("hallId") REFERENCES "EventHall"("id") ON DELETE SET NULL ON UPDATE CASCADE;
