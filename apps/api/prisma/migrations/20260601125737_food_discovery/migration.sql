-- AlterTable
ALTER TABLE "food"."FoodRating" ADD COLUMN     "delivery_rating" INTEGER;

-- AlterTable
ALTER TABLE "food"."MenuItem" ADD COLUMN     "is_staff_pick" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sort_order" INTEGER NOT NULL DEFAULT 0;

