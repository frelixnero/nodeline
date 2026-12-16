import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { sendWorkflowExecutions } from "@/inngest/utils";
import prisma from "@/lib/db";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";

const MAX_ROWS = 1000;
const BATCH_SIZE = 100;

export const importsRouter = createTRPCRouter({
  run: protectedProcedure
    .input(
      z.object({
        workflowId: z.string().min(1, "Workflow is required"),
        key: z
          .string()
          .min(1, "Data key is required")
          .regex(
            /^[A-Za-z_][A-Za-z0-9_]*$/,
            "Use letters, numbers, and underscores; start with a letter or underscore",
          )
          .default("transaction"),
        rows: z
          .array(z.record(z.string(), z.string()))
          .min(1, "No rows to import"),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const workflow = await prisma.workFLow.findUnique({
        where: { id: input.workflowId, userId: ctx.auth.user.id },
      });

      if (!workflow) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Workflow not found",
        });
      }

      const rows = input.rows.slice(0, MAX_ROWS);

      for (let i = 0; i < rows.length; i += BATCH_SIZE) {
        const chunk = rows.slice(i, i + BATCH_SIZE);
        await sendWorkflowExecutions(
          chunk.map((row) => ({
            workflowId: input.workflowId,
            initialData: { [input.key]: row },
          })),
        );
      }

      return {
        count: rows.length,
        truncated: input.rows.length > MAX_ROWS,
      };
    }),
});
