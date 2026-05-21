/*
  Warnings:

  - The `bedType` column on the `Room` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the `RoomPhoto` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "RoomBedType" AS ENUM ('SINGLE', 'DOUBLE', 'QUEEN', 'KING', 'TWIN', 'FAMILY', 'SUITE');

-- CreateEnum
CREATE TYPE "RoomStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- DropForeignKey
ALTER TABLE "RoomPhoto" DROP CONSTRAINT "RoomPhoto_roomId_fkey";

-- AlterTable
ALTER TABLE "Room" ADD COLUMN     "checkInTime" TEXT,
ADD COLUMN     "checkOutTime" TEXT,
ADD COLUMN     "maxStay" INTEGER NOT NULL DEFAULT 30,
ADD COLUMN     "minStay" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "photos" TEXT[],
ADD COLUMN     "status" "RoomStatus" NOT NULL DEFAULT 'ACTIVE',
DROP COLUMN "bedType",
ADD COLUMN     "bedType" "RoomBedType";

-- DropTable
DROP TABLE "RoomPhoto";
