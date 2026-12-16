-- AlterEnum
ALTER TYPE "NodeType" ADD VALUE 'TABLE_TRIGGER';
ALTER TYPE "NodeType" ADD VALUE 'ESCALATE';

-- CreateEnum
CREATE TYPE "EscalationStatus" AS ENUM ('PENDING', 'APPROVED', 'DISMISSED', 'TIMED_OUT');

-- CreateTable
CREATE TABLE "Escalation" (
    "id" TEXT NOT NULL,
    "escalationId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "lead" JSONB NOT NULL DEFAULT '{}',
    "status" "EscalationStatus" NOT NULL DEFAULT 'PENDING',
    "decision" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "resolvedAt" TIMESTAMP(3),
    "workflowId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Escalation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Escalation_escalationId_key" ON "Escalation"("escalationId");
CREATE INDEX "Escalation_userId_idx" ON "Escalation"("userId");
CREATE INDEX "Escalation_workflowId_idx" ON "Escalation"("workflowId");
CREATE INDEX "Escalation_status_idx" ON "Escalation"("status");

-- AddForeignKey
ALTER TABLE "Escalation" ADD CONSTRAINT "Escalation_workflowId_fkey" FOREIGN KEY ("workflowId") REFERENCES "WorkFLow"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Escalation" ADD CONSTRAINT "Escalation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
