-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "OrderStatus" ADD VALUE 'PACKING';
ALTER TYPE "OrderStatus" ADD VALUE 'ISSUE';

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "courier" TEXT,
ADD COLUMN     "courierRef" TEXT,
ADD COLUMN     "issueFrom" "OrderStatus",
ADD COLUMN     "paidBy" TEXT,
ADD COLUMN     "paymentMethod" TEXT,
ADD COLUMN     "paymentRef" TEXT,
ADD COLUMN     "refundedAt" TIMESTAMP(3);
