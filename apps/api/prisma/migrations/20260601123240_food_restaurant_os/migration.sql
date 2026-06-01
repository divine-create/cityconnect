-- AlterTable
ALTER TABLE "food"."FoodOrder" ADD COLUMN     "cancel_reason" TEXT;

-- AlterTable
ALTER TABLE "food"."Restaurant" ADD COLUMN     "paused_until" TIMESTAMP(3);

