-- CreateEnum
CREATE TYPE "core"."TransactionType" AS ENUM ('CREDIT', 'DEBIT', 'TRANSFER');

-- CreateEnum
CREATE TYPE "core"."TransactionStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED', 'REVERSED');

-- CreateTable
CREATE TABLE "core"."Transaction" (
    "id" TEXT NOT NULL,
    "wallet_id" TEXT NOT NULL,
    "type" "core"."TransactionType" NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "balance_before" DECIMAL(12,2) NOT NULL,
    "balance_after" DECIMAL(12,2) NOT NULL,
    "reference" TEXT NOT NULL,
    "status" "core"."TransactionStatus" NOT NULL DEFAULT 'PENDING',
    "description" TEXT NOT NULL,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Transaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "core"."PaystackPayment" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "wallet_id" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "paystack_status" TEXT NOT NULL,
    "paystack_ref" TEXT,
    "authorization_url" TEXT,
    "channel" TEXT,
    "paid_at" TIMESTAMP(3),
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaystackPayment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Transaction_reference_key" ON "core"."Transaction"("reference");

-- CreateIndex
CREATE INDEX "Transaction_wallet_id_idx" ON "core"."Transaction"("wallet_id");

-- CreateIndex
CREATE INDEX "Transaction_reference_idx" ON "core"."Transaction"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "PaystackPayment_reference_key" ON "core"."PaystackPayment"("reference");

-- AddForeignKey
ALTER TABLE "core"."Transaction" ADD CONSTRAINT "Transaction_wallet_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "core"."Wallet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
