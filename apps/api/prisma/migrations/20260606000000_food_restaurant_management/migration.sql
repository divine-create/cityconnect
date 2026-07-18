-- CreateEnum
CREATE TYPE "food"."PromoDiscountType" AS ENUM ('PERCENT', 'FLAT');

-- AlterTable: Add new columns to Restaurant
ALTER TABLE "food"."Restaurant" ADD COLUMN "announcement" TEXT,
    ADD COLUMN "max_orders_hour" INTEGER;

-- AlterTable: Add discount_amount and promo_code_id to FoodOrder
ALTER TABLE "food"."FoodOrder" ADD COLUMN "discount_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    ADD COLUMN "promo_code_id" TEXT;

-- AlterTable: Add category_id to MenuItem
ALTER TABLE "food"."MenuItem" ADD COLUMN "category_id" TEXT;

-- CreateTable
CREATE TABLE "food"."OperatingHours" (
    "id" TEXT NOT NULL,
    "restaurant_id" TEXT NOT NULL,
    "day_of_week" INTEGER NOT NULL,
    "open_time" TEXT NOT NULL,
    "close_time" TEXT NOT NULL,
    "is_closed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OperatingHours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food"."MenuCategory" (
    "id" TEXT NOT NULL,
    "restaurant_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MenuCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food"."OrderUpdate" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "note" TEXT,
    "created_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrderUpdate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food"."PromoCode" (
    "id" TEXT NOT NULL,
    "restaurant_id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "discount_type" "food"."PromoDiscountType" NOT NULL,
    "discount_value" DECIMAL(10,2) NOT NULL,
    "min_order" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "max_uses" INTEGER,
    "used_count" INTEGER NOT NULL DEFAULT 0,
    "valid_from" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "valid_until" TIMESTAMP(3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PromoCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food"."RestaurantAnnouncement" (
    "id" TEXT NOT NULL,
    "restaurant_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "expires_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RestaurantAnnouncement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OperatingHours_restaurant_id_day_of_week_key" ON "food"."OperatingHours"("restaurant_id", "day_of_week");

-- CreateIndex
CREATE INDEX "MenuCategory_restaurant_id_idx" ON "food"."MenuCategory"("restaurant_id");

-- CreateIndex
CREATE INDEX "OrderUpdate_order_id_idx" ON "food"."OrderUpdate"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "PromoCode_restaurant_id_code_key" ON "food"."PromoCode"("restaurant_id", "code");

-- CreateIndex
CREATE INDEX "PromoCode_restaurant_id_idx" ON "food"."PromoCode"("restaurant_id");

-- CreateIndex
CREATE INDEX "RestaurantAnnouncement_restaurant_id_idx" ON "food"."RestaurantAnnouncement"("restaurant_id");

-- CreateIndex
CREATE INDEX "MenuItem_category_id_idx" ON "food"."MenuItem"("category_id");

-- AddForeignKey
ALTER TABLE "food"."OperatingHours" ADD CONSTRAINT "OperatingHours_restaurant_id_fkey" FOREIGN KEY ("restaurant_id") REFERENCES "food"."Restaurant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "food"."MenuCategory" ADD CONSTRAINT "MenuCategory_restaurant_id_fkey" FOREIGN KEY ("restaurant_id") REFERENCES "food"."Restaurant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "food"."MenuItem" ADD CONSTRAINT "MenuItem_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "food"."MenuCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "food"."OrderUpdate" ADD CONSTRAINT "OrderUpdate_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "food"."FoodOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "food"."PromoCode" ADD CONSTRAINT "PromoCode_restaurant_id_fkey" FOREIGN KEY ("restaurant_id") REFERENCES "food"."Restaurant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "food"."RestaurantAnnouncement" ADD CONSTRAINT "RestaurantAnnouncement_restaurant_id_fkey" FOREIGN KEY ("restaurant_id") REFERENCES "food"."Restaurant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
