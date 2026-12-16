import { createId } from "@paralleldrive/cuid2";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { PAGINATION } from "@/config/constant";
import { EscalationStatus } from "@/generated/prisma/enums";
import { inngest } from "@/inngest/client";
import prisma from "@/lib/db";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";

const getOwnedEscalation = async (escalationId: string, userId: string) => {
  const escalation = await prisma.escalation.findFirst({
    where: { escalationId, userId },
  });

  if (!escalation) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Escalation not found",
    });
  }

  return escalation;
};

const resolve = async (
  escalationId: string,
  userId: string,
  decision: "approve" | "dismiss",
) => {
  // Validate ownership (throws if the escalation doesn't exist or isn't owned).
  await getOwnedEscalation(escalationId, userId);

  // Notify any paused workflow of the decision. If the workflow already timed
  // out, this is a no-op on the workflow side, but we still record the decision.
  await inngest.send({
    name: "escalation/resolved",
    data: { escalationId, decision },
    id: createId(),
  });

  return prisma.escalation.update({
    where: { escalationId },
    data: {
      status:
        decision === "approve"
          ? EscalationStatus.APPROVED
          : EscalationStatus.DISMISSED,
      decision,
      resolvedAt: new Date(),
    },
  });
};

export const escalationsRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z.object({
        page: z.number().default(PAGINATION.DEFAULT_PAGE),
        pageSize: z
          .number()
          .min(PAGINATION.MIN_PAGE_SIZE)
          .max(PAGINATION.MAX_PAGE_SIZE)
          .default(PAGINATION.DEFAULT_PAGE_SIZE),
        status: z
          .nativeEnum(EscalationStatus)
          .default(EscalationStatus.PENDING),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { page, pageSize, status } = input;

      const where = { userId: ctx.auth.user.id, status };

      const [items, totalCount] = await Promise.all([
        prisma.escalation.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * pageSize,
          take: pageSize,
          include: {
            workflow: { select: { id: true, name: true } },
          },
        }),
        prisma.escalation.count({ where }),
      ]);

      const totalPages = Math.ceil(totalCount / pageSize);

      return {
        items,
        page,
        pageSize,
        totalCount,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      };
    }),

  getOne: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const escalation = await prisma.escalation.findFirst({
        where: { id: input.id, userId: ctx.auth.user.id },
        include: {
          workflow: { select: { id: true, name: true } },
        },
      });

      if (!escalation) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Escalation not found",
        });
      }

      return escalation;
    }),

  approve: protectedProcedure
    .input(z.object({ escalationId: z.string() }))
    .mutation(({ ctx, input }) =>
      resolve(input.escalationId, ctx.auth.user.id, "approve"),
    ),

  dismiss: protectedProcedure
    .input(z.object({ escalationId: z.string() }))
    .mutation(({ ctx, input }) =>
      resolve(input.escalationId, ctx.auth.user.id, "dismiss"),
    ),
});
