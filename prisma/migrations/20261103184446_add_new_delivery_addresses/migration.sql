/*
  Warnings:

  - You are about to drop the `DeliveryAssignment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `DeliveryBroadcast` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "DeliveryAssignment" DROP CONSTRAINT "DeliveryAssignment_assignedToId_fkey";

-- DropForeignKey
ALTER TABLE "DeliveryAssignment" DROP CONSTRAINT "DeliveryAssignment_shopOrderId_fkey";

-- DropForeignKey
ALTER TABLE "DeliveryBroadcast" DROP CONSTRAINT "DeliveryBroadcast_assignmentId_fkey";

-- DropForeignKey
ALTER TABLE "DeliveryBroadcast" DROP CONSTRAINT "DeliveryBroadcast_deliveryWorkerId_fkey";

-- AlterTable
ALTER TABLE "ShopOrder" ADD COLUMN     "deliveryAddress" TEXT,
ADD COLUMN     "deliverylatlon" DECIMAL(65,30)[],
ADD COLUMN     "shopaddress" TEXT,
ADD COLUMN     "shoplatlon" DECIMAL(65,30)[];

-- AlterTable
ALTER TABLE "Store" ADD COLUMN     "address" TEXT,
ADD COLUMN     "latlon" DECIMAL(65,30)[] DEFAULT ARRAY[0, 0]::DECIMAL(65,30)[];

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "address" TEXT,
ADD COLUMN     "latlon" DECIMAL(65,30)[] DEFAULT ARRAY[0, 0]::DECIMAL(65,30)[];

-- DropTable
DROP TABLE "DeliveryAssignment";

-- DropTable
DROP TABLE "DeliveryBroadcast";

-- CreateTable
CREATE TABLE "Assignment" (
    "id" TEXT NOT NULL,
    "shopOrderId" TEXT NOT NULL,
    "status" "DeliveryAssignmentStatus" NOT NULL DEFAULT 'PENDING',
    "assignedToId" TEXT,
    "deliveryFee" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "assignedAt" TIMESTAMP(3),
    "broadcastedAt" TIMESTAMP(3),
    "pickedUpAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),
    "shopaddress" TEXT,
    "shoplatlon" DECIMAL(65,30)[],
    "deliveryAddress" TEXT,
    "deliverylatlon" DECIMAL(65,30)[],
    "recipientName" TEXT,
    "recipientPhone" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_BroadcastedDeliveryPeople" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_BroadcastedDeliveryPeople_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Assignment_shopOrderId_key" ON "Assignment"("shopOrderId");

-- CreateIndex
CREATE INDEX "Assignment_assignedToId_status_idx" ON "Assignment"("assignedToId", "status");

-- CreateIndex
CREATE INDEX "Assignment_status_createdAt_idx" ON "Assignment"("status", "createdAt");

-- CreateIndex
CREATE INDEX "_BroadcastedDeliveryPeople_B_index" ON "_BroadcastedDeliveryPeople"("B");

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_shopOrderId_fkey" FOREIGN KEY ("shopOrderId") REFERENCES "ShopOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BroadcastedDeliveryPeople" ADD CONSTRAINT "_BroadcastedDeliveryPeople_A_fkey" FOREIGN KEY ("A") REFERENCES "Assignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BroadcastedDeliveryPeople" ADD CONSTRAINT "_BroadcastedDeliveryPeople_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
