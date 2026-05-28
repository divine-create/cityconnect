-- CreateEnum
CREATE TYPE "commerce"."MerchantCategory" AS ENUM ('SUPERMARKET', 'PHARMACY', 'CONVENIENCE_STORE', 'ELECTRONICS', 'FASHION', 'HARDWARE', 'BAKERY', 'OTHER');

-- CreateEnum
CREATE TYPE "commerce"."OrderStatus" AS ENUM ('PENDING', 'CONFIRMED', 'READY', 'DELIVERED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "food"."FoodOrderStatus" AS ENUM ('PENDING', 'CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "health"."ClinicType" AS ENUM ('HOSPITAL', 'CLINIC', 'PHARMACY', 'LABORATORY', 'DENTAL', 'OPTICAL');

-- CreateEnum
CREATE TYPE "health"."AppointmentStatus" AS ENUM ('BOOKED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW');

-- CreateEnum
CREATE TYPE "housing"."PropertyType" AS ENUM ('APARTMENT', 'HOUSE', 'ROOM', 'STUDIO', 'OFFICE', 'SHOP');

-- CreateEnum
CREATE TYPE "housing"."RentPeriod" AS ENUM ('MONTHLY', 'QUARTERLY', 'ANNUALLY');

-- CreateEnum
CREATE TYPE "housing"."EnquiryStatus" AS ENUM ('OPEN', 'RESPONDED', 'CLOSED');

-- CreateEnum
CREATE TYPE "housing"."TenancyStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'TERMINATED');

-- CreateEnum
CREATE TYPE "events"."EventCategory" AS ENUM ('MUSIC', 'FOOD', 'SPORTS', 'TECH', 'ARTS', 'COMMUNITY', 'RELIGIOUS', 'MARKET', 'OTHER');

-- CreateEnum
CREATE TYPE "events"."TicketStatus" AS ENUM ('VALID', 'USED', 'CANCELLED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "delivery"."VehicleType" AS ENUM ('MOTORCYCLE', 'BICYCLE', 'CAR', 'VAN');

-- CreateEnum
CREATE TYPE "delivery"."DeliveryStatus" AS ENUM ('PENDING', 'ASSIGNED', 'PICKED_UP', 'DELIVERED', 'CANCELLED', 'FAILED');

-- CreateTable
CREATE TABLE "commerce"."Merchant" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" "commerce"."MerchantCategory" NOT NULL,
    "address" TEXT NOT NULL,
    "district_id" TEXT NOT NULL,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "phone" TEXT,
    "logo_url" TEXT,
    "is_open" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Merchant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "commerce"."Product" (
    "id" TEXT NOT NULL,
    "merchant_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" DECIMAL(10,2) NOT NULL,
    "image_url" TEXT,
    "category" TEXT,
    "in_stock" BOOLEAN NOT NULL DEFAULT true,
    "stock_count" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "commerce"."Order" (
    "id" TEXT NOT NULL,
    "merchant_id" TEXT NOT NULL,
    "buyer_id" TEXT NOT NULL,
    "status" "commerce"."OrderStatus" NOT NULL DEFAULT 'PENDING',
    "total_amount" DECIMAL(10,2) NOT NULL,
    "delivery_address" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "commerce"."OrderItem" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price" DECIMAL(10,2) NOT NULL,
    "subtotal" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food"."Restaurant" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "cuisine_type" TEXT,
    "address" TEXT NOT NULL,
    "district_id" TEXT NOT NULL,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "phone" TEXT,
    "logo_url" TEXT,
    "cover_url" TEXT,
    "is_open" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "avg_rating" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "rating_count" INTEGER NOT NULL DEFAULT 0,
    "prep_time_min" INTEGER NOT NULL DEFAULT 20,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Restaurant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food"."MenuItem" (
    "id" TEXT NOT NULL,
    "restaurant_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" DECIMAL(10,2) NOT NULL,
    "image_url" TEXT,
    "category" TEXT,
    "is_available" BOOLEAN NOT NULL DEFAULT true,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MenuItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food"."FoodOrder" (
    "id" TEXT NOT NULL,
    "restaurant_id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "status" "food"."FoodOrderStatus" NOT NULL DEFAULT 'PENDING',
    "total_amount" DECIMAL(10,2) NOT NULL,
    "delivery_address" TEXT,
    "delivery_fee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "notes" TEXT,
    "estimated_time" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FoodOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food"."FoodOrderItem" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "menu_item_id" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price" DECIMAL(10,2) NOT NULL,
    "subtotal" DECIMAL(10,2) NOT NULL,
    "notes" TEXT,

    CONSTRAINT "FoodOrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food"."FoodRating" (
    "id" TEXT NOT NULL,
    "restaurant_id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FoodRating_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health"."Clinic" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "health"."ClinicType" NOT NULL DEFAULT 'CLINIC',
    "address" TEXT NOT NULL,
    "district_id" TEXT NOT NULL,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "phone" TEXT,
    "logo_url" TEXT,
    "is_open" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Clinic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health"."Doctor" (
    "id" TEXT NOT NULL,
    "clinic_id" TEXT NOT NULL,
    "user_id" TEXT,
    "name" TEXT NOT NULL,
    "specialty" TEXT NOT NULL,
    "bio" TEXT,
    "photo_url" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Doctor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health"."AvailabilitySlot" (
    "id" TEXT NOT NULL,
    "doctor_id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "start_time" TEXT NOT NULL,
    "end_time" TEXT NOT NULL,
    "is_booked" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "AvailabilitySlot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health"."Appointment" (
    "id" TEXT NOT NULL,
    "clinic_id" TEXT NOT NULL,
    "doctor_id" TEXT NOT NULL,
    "patient_id" TEXT NOT NULL,
    "slot_id" TEXT NOT NULL,
    "status" "health"."AppointmentStatus" NOT NULL DEFAULT 'BOOKED',
    "reason" TEXT,
    "notes" TEXT,
    "fee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Appointment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health"."PatientProfile" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "blood_group" TEXT,
    "genotype" TEXT,
    "allergies" TEXT[],
    "conditions" TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PatientProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "housing"."Landlord" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "business_name" TEXT,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "nin_verified_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Landlord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "housing"."Property" (
    "id" TEXT NOT NULL,
    "landlord_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "type" "housing"."PropertyType" NOT NULL DEFAULT 'APARTMENT',
    "rent_amount" DECIMAL(12,2) NOT NULL,
    "rent_period" "housing"."RentPeriod" NOT NULL DEFAULT 'MONTHLY',
    "rooms" INTEGER NOT NULL DEFAULT 1,
    "bathrooms" INTEGER NOT NULL DEFAULT 1,
    "address" TEXT NOT NULL,
    "district_id" TEXT NOT NULL,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "photos" TEXT[],
    "amenities" TEXT[],
    "is_available" BOOLEAN NOT NULL DEFAULT true,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Property_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "housing"."Enquiry" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "status" "housing"."EnquiryStatus" NOT NULL DEFAULT 'OPEN',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Enquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "housing"."EnquiryMessage" (
    "id" TEXT NOT NULL,
    "enquiry_id" TEXT NOT NULL,
    "sender_id" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EnquiryMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "housing"."Tenancy" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3),
    "monthly_rent" DECIMAL(12,2) NOT NULL,
    "status" "housing"."TenancyStatus" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Tenancy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "housing"."RentPayment" (
    "id" TEXT NOT NULL,
    "tenancy_id" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "month" TEXT NOT NULL,
    "transaction_id" TEXT,
    "paid_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RentPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events"."Organiser" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "bio" TEXT,
    "logo_url" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Organiser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events"."Event" (
    "id" TEXT NOT NULL,
    "organiser_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" "events"."EventCategory" NOT NULL DEFAULT 'OTHER',
    "address" TEXT NOT NULL,
    "district_id" TEXT NOT NULL,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "cover_url" TEXT,
    "starts_at" TIMESTAMP(3) NOT NULL,
    "ends_at" TIMESTAMP(3),
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events"."TicketType" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "sold" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "TicketType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events"."Ticket" (
    "id" TEXT NOT NULL,
    "ticket_type_id" TEXT NOT NULL,
    "buyer_id" TEXT NOT NULL,
    "qr_code" TEXT NOT NULL,
    "status" "events"."TicketStatus" NOT NULL DEFAULT 'VALID',
    "purchased_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Ticket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events"."TicketScan" (
    "id" TEXT NOT NULL,
    "ticket_id" TEXT NOT NULL,
    "scanned_by" TEXT NOT NULL,
    "scanned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TicketScan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "delivery"."Rider" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "vehicle_type" "delivery"."VehicleType" NOT NULL DEFAULT 'MOTORCYCLE',
    "plate_number" TEXT,
    "is_online" BOOLEAN NOT NULL DEFAULT false,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "district_id" TEXT NOT NULL,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Rider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "delivery"."DeliveryJob" (
    "id" TEXT NOT NULL,
    "rider_id" TEXT,
    "source_module" TEXT NOT NULL,
    "source_order_id" TEXT NOT NULL,
    "status" "delivery"."DeliveryStatus" NOT NULL DEFAULT 'PENDING',
    "pickup_address" TEXT NOT NULL,
    "pickup_lat" DOUBLE PRECISION,
    "pickup_lng" DOUBLE PRECISION,
    "dropoff_address" TEXT NOT NULL,
    "dropoff_lat" DOUBLE PRECISION,
    "dropoff_lng" DOUBLE PRECISION,
    "customer_id" TEXT NOT NULL,
    "customer_phone" TEXT,
    "distance_km" DOUBLE PRECISION,
    "fee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "assigned_at" TIMESTAMP(3),
    "picked_up_at" TIMESTAMP(3),
    "delivered_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DeliveryJob_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Merchant_user_id_key" ON "commerce"."Merchant"("user_id");

-- CreateIndex
CREATE INDEX "Merchant_district_id_idx" ON "commerce"."Merchant"("district_id");

-- CreateIndex
CREATE INDEX "Product_merchant_id_idx" ON "commerce"."Product"("merchant_id");

-- CreateIndex
CREATE INDEX "Order_buyer_id_idx" ON "commerce"."Order"("buyer_id");

-- CreateIndex
CREATE INDEX "Order_merchant_id_idx" ON "commerce"."Order"("merchant_id");

-- CreateIndex
CREATE UNIQUE INDEX "Restaurant_user_id_key" ON "food"."Restaurant"("user_id");

-- CreateIndex
CREATE INDEX "Restaurant_district_id_idx" ON "food"."Restaurant"("district_id");

-- CreateIndex
CREATE INDEX "MenuItem_restaurant_id_idx" ON "food"."MenuItem"("restaurant_id");

-- CreateIndex
CREATE INDEX "FoodOrder_customer_id_idx" ON "food"."FoodOrder"("customer_id");

-- CreateIndex
CREATE INDEX "FoodOrder_restaurant_id_idx" ON "food"."FoodOrder"("restaurant_id");

-- CreateIndex
CREATE UNIQUE INDEX "FoodRating_order_id_key" ON "food"."FoodRating"("order_id");

-- CreateIndex
CREATE INDEX "FoodRating_restaurant_id_idx" ON "food"."FoodRating"("restaurant_id");

-- CreateIndex
CREATE UNIQUE INDEX "Clinic_user_id_key" ON "health"."Clinic"("user_id");

-- CreateIndex
CREATE INDEX "Clinic_district_id_idx" ON "health"."Clinic"("district_id");

-- CreateIndex
CREATE INDEX "Doctor_clinic_id_idx" ON "health"."Doctor"("clinic_id");

-- CreateIndex
CREATE INDEX "AvailabilitySlot_doctor_id_date_idx" ON "health"."AvailabilitySlot"("doctor_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "Appointment_slot_id_key" ON "health"."Appointment"("slot_id");

-- CreateIndex
CREATE INDEX "Appointment_patient_id_idx" ON "health"."Appointment"("patient_id");

-- CreateIndex
CREATE INDEX "Appointment_clinic_id_idx" ON "health"."Appointment"("clinic_id");

-- CreateIndex
CREATE UNIQUE INDEX "PatientProfile_user_id_key" ON "health"."PatientProfile"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "Landlord_user_id_key" ON "housing"."Landlord"("user_id");

-- CreateIndex
CREATE INDEX "Property_district_id_idx" ON "housing"."Property"("district_id");

-- CreateIndex
CREATE INDEX "Enquiry_tenant_id_idx" ON "housing"."Enquiry"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "Organiser_user_id_key" ON "events"."Organiser"("user_id");

-- CreateIndex
CREATE INDEX "Event_district_id_starts_at_idx" ON "events"."Event"("district_id", "starts_at");

-- CreateIndex
CREATE UNIQUE INDEX "Ticket_qr_code_key" ON "events"."Ticket"("qr_code");

-- CreateIndex
CREATE INDEX "Ticket_buyer_id_idx" ON "events"."Ticket"("buyer_id");

-- CreateIndex
CREATE UNIQUE INDEX "Rider_user_id_key" ON "delivery"."Rider"("user_id");

-- CreateIndex
CREATE INDEX "Rider_district_id_is_online_idx" ON "delivery"."Rider"("district_id", "is_online");

-- CreateIndex
CREATE INDEX "DeliveryJob_status_idx" ON "delivery"."DeliveryJob"("status");

-- CreateIndex
CREATE INDEX "DeliveryJob_customer_id_idx" ON "delivery"."DeliveryJob"("customer_id");

-- AddForeignKey
ALTER TABLE "commerce"."Product" ADD CONSTRAINT "Product_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "commerce"."Merchant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commerce"."Order" ADD CONSTRAINT "Order_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "commerce"."Merchant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commerce"."OrderItem" ADD CONSTRAINT "OrderItem_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "commerce"."Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commerce"."OrderItem" ADD CONSTRAINT "OrderItem_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "commerce"."Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "food"."MenuItem" ADD CONSTRAINT "MenuItem_restaurant_id_fkey" FOREIGN KEY ("restaurant_id") REFERENCES "food"."Restaurant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "food"."FoodOrder" ADD CONSTRAINT "FoodOrder_restaurant_id_fkey" FOREIGN KEY ("restaurant_id") REFERENCES "food"."Restaurant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "food"."FoodOrderItem" ADD CONSTRAINT "FoodOrderItem_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "food"."FoodOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "food"."FoodOrderItem" ADD CONSTRAINT "FoodOrderItem_menu_item_id_fkey" FOREIGN KEY ("menu_item_id") REFERENCES "food"."MenuItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health"."Doctor" ADD CONSTRAINT "Doctor_clinic_id_fkey" FOREIGN KEY ("clinic_id") REFERENCES "health"."Clinic"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health"."AvailabilitySlot" ADD CONSTRAINT "AvailabilitySlot_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "health"."Doctor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health"."Appointment" ADD CONSTRAINT "Appointment_clinic_id_fkey" FOREIGN KEY ("clinic_id") REFERENCES "health"."Clinic"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health"."Appointment" ADD CONSTRAINT "Appointment_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "health"."Doctor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health"."Appointment" ADD CONSTRAINT "Appointment_slot_id_fkey" FOREIGN KEY ("slot_id") REFERENCES "health"."AvailabilitySlot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "housing"."Property" ADD CONSTRAINT "Property_landlord_id_fkey" FOREIGN KEY ("landlord_id") REFERENCES "housing"."Landlord"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "housing"."Enquiry" ADD CONSTRAINT "Enquiry_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "housing"."Property"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "housing"."EnquiryMessage" ADD CONSTRAINT "EnquiryMessage_enquiry_id_fkey" FOREIGN KEY ("enquiry_id") REFERENCES "housing"."Enquiry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "housing"."Tenancy" ADD CONSTRAINT "Tenancy_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "housing"."Property"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "housing"."RentPayment" ADD CONSTRAINT "RentPayment_tenancy_id_fkey" FOREIGN KEY ("tenancy_id") REFERENCES "housing"."Tenancy"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events"."Event" ADD CONSTRAINT "Event_organiser_id_fkey" FOREIGN KEY ("organiser_id") REFERENCES "events"."Organiser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events"."TicketType" ADD CONSTRAINT "TicketType_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"."Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events"."Ticket" ADD CONSTRAINT "Ticket_ticket_type_id_fkey" FOREIGN KEY ("ticket_type_id") REFERENCES "events"."TicketType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events"."TicketScan" ADD CONSTRAINT "TicketScan_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "events"."Ticket"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delivery"."DeliveryJob" ADD CONSTRAINT "DeliveryJob_rider_id_fkey" FOREIGN KEY ("rider_id") REFERENCES "delivery"."Rider"("id") ON DELETE SET NULL ON UPDATE CASCADE;

