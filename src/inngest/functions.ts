// src/inngest/functions.ts

import { slack } from "better-auth";
import { NonRetriableError } from "inngest";
import { getExecutor } from "@/features/executions/lib/executor-regitstry";
import { ExecutionStatus, type NodeType } from "@/generated/prisma/enums";
import prisma from "@/lib/db";
import { AnthropicChannel } from "./channels/anthropic";
import { discordChannel } from "./channels/discord";
import { emailTriggerChannel } from "./channels/email-trigger";
import { escalateChannel } from "./channels/escalate";
import { geminiChannel } from "./channels/gemini";
import { generateReceiptChannel } from "./channels/generate-receipt";
import { googleFormTriggerChannel } from "./channels/google-form-trigger";
import { httpRequestChannel } from "./channels/http-request";
import { manualTriggerChannel } from "./channels/manual-trigger";
import { ocrChannel } from "./channels/ocr";
import { openAIChannel } from "./channels/openai";
import { paystackTriggerChannel } from "./channels/paystack-trigger";
import { scheduleTriggerChannel } from "./channels/schedule-trigger";
import { sendEmailChannel } from "./channels/send-email";
import { sendTelegramChannel } from "./channels/send-telegram";
import { sendWhatsappChannel } from "./channels/send-whatsapp";
import { slackChannel } from "./channels/slack";
import { slackTriggerChannel } from "./channels/slack-trigger";
import { stripeTriggerChannel } from "./channels/stripe-trigger";
import { tableChannel } from "./channels/table";
import { tableTriggerChannel } from "./channels/table-trigger";
import { telegramTriggerChannel } from "./channels/telegram-trigger";
import { waitChannel } from "./channels/wait";
import { whatsappTriggerChannel } from "./channels/whatsapp-trigger";
import { inngest } from "./client";
import { topologicalSort } from "./utils";

export const executeWorkflow = inngest.createFunction(
  {
    id: "execute-workflow",
    retries: 0,
    onFailure: async ({ event, step }) => {
      return prisma.execution.update({
        where: { inngestEventId: event.data.event.id },
        data: {
          status: ExecutionStatus.FAILED,
          error: event.data.error.message,
          errorStack: event.data.error.stack,
        },
      });
    },
  },
  {
    event: "workflow/execute.workflow",
    channels: [
      httpRequestChannel(),
      manualTriggerChannel(),
      googleFormTriggerChannel(),
      stripeTriggerChannel(),
      geminiChannel(),
      openAIChannel(),
      AnthropicChannel(),
      discordChannel(),
      slackChannel(),
      paystackTriggerChannel(),
      sendEmailChannel(),
      sendWhatsappChannel(),
      sendTelegramChannel(),
      generateReceiptChannel(),
      tableChannel(),
      whatsappTriggerChannel(),
      telegramTriggerChannel(),
      slackTriggerChannel(),
      ocrChannel(),
      tableTriggerChannel(),
      escalateChannel(),
      waitChannel(),
      scheduleTriggerChannel(),
      emailTriggerChannel(),
    ],
  },
  async ({ event, step, publish }) => {
    const inngestEventId = event.id;
    const workflowId = event.data.workflowId;

    if (!inngestEventId || !workflowId) {
      throw new NonRetriableError("Event ID or Workflow ID is required");
    }

    await step.run("create-execution", async () => {
      return prisma.execution.create({
        data: {
          workflowId,
          inngestEventId,
        },
      });
    });

    const sortedNodes = await step.run("prepare-workflow", async () => {
      const workflow = await prisma.workFLow.findUniqueOrThrow({
        where: { id: workflowId },
        include: {
          nodes: true,
          connections: true,
        },
      });

      return topologicalSort(workflow.nodes, workflow.connections);
    });

    const userId = await step.run("find-user-id", async () => {
      const workflow = await prisma.workFLow.findUniqueOrThrow({
        where: { id: workflowId },
        select: {
          userId: true,
        },
      });
      return workflow.userId;
    });

    // Initialize context with any initail data from the trigger
    let context = event.data.initialData || {};

    // execute each node
    for (const node of sortedNodes) {
      const executor = getExecutor(node.type as NodeType);
      context = await executor({
        data: node.data as Record<string, unknown>,
        context,
        userId,
        workflowId,
        nodeId: node.id,
        step,
        publish,
      });
    }

    await step.run("update-execution", async () => {
      return prisma.execution.update({
        where: { inngestEventId, workflowId },
        data: {
          status: ExecutionStatus.SUCCESS,
          completedAt: new Date(),
          output: context,
        },
      });
    });

    return {
      workflowId,
      result: context,
    };
  },
);
