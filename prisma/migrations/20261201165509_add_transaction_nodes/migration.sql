-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "NodeType" ADD VALUE 'PAYSTACK_TRIGGER';
ALTER TYPE "NodeType" ADD VALUE 'SEND_EMAIL';
ALTER TYPE "NodeType" ADD VALUE 'GENERATE_RECEIPT';
