-- CreateEnum
CREATE TYPE "DeliveryAssignmentStatus" AS ENUM ('PENDING', 'BROADCASTING', 'ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "DeliveryBroadcastStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED');

-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'DELIVERY';

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "shippingAddress" TEXT,
ADD COLUMN     "shippingCity" TEXT,
ADD COLUMN     "shippingName" TEXT,
ADD COLUMN     "shippingPhone" TEXT;

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "shopOrderId" TEXT,
ADD COLUMN     "unitPrice" DECIMAL(12,2) NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "DeliveryAssignment" (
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
    "deliveryAddress" TEXT,
    "recipientName" TEXT,
    "recipientPhone" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DeliveryAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeliveryBroadcast" (
    "id" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "deliveryWorkerId" TEXT NOT NULL,
    "status" "DeliveryBroadcastStatus" NOT NULL DEFAULT 'PENDING',
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "respondedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),

    CONSTRAINT "DeliveryBroadcast_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DeliveryAssignment_shopOrderId_key" ON "DeliveryAssignment"("shopOrderId");

-- CreateIndex
CREATE INDEX "DeliveryAssignment_assignedToId_status_idx" ON "DeliveryAssignment"("assignedToId", "status");

-- CreateIndex
CREATE INDEX "DeliveryAssignment_status_createdAt_idx" ON "DeliveryAssignment"("status", "createdAt");

-- CreateIndex
CREATE INDEX "DeliveryBroadcast_deliveryWorkerId_status_idx" ON "DeliveryBroadcast"("deliveryWorkerId", "status");

-- CreateIndex
CREATE INDEX "DeliveryBroadcast_assignmentId_status_idx" ON "DeliveryBroadcast"("assignmentId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "DeliveryBroadcast_assignmentId_deliveryWorkerId_key" ON "DeliveryBroadcast"("assignmentId", "deliveryWorkerId");

-- CreateIndex
CREATE INDEX "OrderItem_shopOrderId_idx" ON "OrderItem"("shopOrderId");

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_shopOrderId_fkey" FOREIGN KEY ("shopOrderId") REFERENCES "ShopOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliveryAssignment" ADD CONSTRAINT "DeliveryAssignment_shopOrderId_fkey" FOREIGN KEY ("shopOrderId") REFERENCES "ShopOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliveryAssignment" ADD CONSTRAINT "DeliveryAssignment_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliveryBroadcast" ADD CONSTRAINT "DeliveryBroadcast_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "DeliveryAssignment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliveryBroadcast" ADD CONSTRAINT "DeliveryBroadcast_deliveryWorkerId_fkey" FOREIGN KEY ("deliveryWorkerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
