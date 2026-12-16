import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { PAGINATION } from "@/config/constant";
import prisma from "@/lib/db";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import { rowDataSchema, tableColumnsSchema } from "../types";

const getOwnedTable = async (tableId: string, userId: string) => {
  const table = await prisma.table.findFirst({
    where: { id: tableId, userId },
  });

  if (!table) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Table not found" });
  }

  return table;
};

const getOwnedRow = async (rowId: string, userId: string) => {
  const row = await prisma.row.findFirst({
    where: { id: rowId, table: { userId } },
  });

  if (!row) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Row not found" });
  }

  return row;
};

const paginate = (page: number, pageSize: number, totalCount: number) => {
  const totalPages = Math.ceil(totalCount / pageSize);

  return {
    page,
    pageSize,
    totalCount,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
};

export const tablesRouter = createTRPCRouter({
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "Name is required"),
        columns: tableColumnsSchema.default([]),
      }),
    )
    .mutation(({ ctx, input }) => {
      return prisma.table.create({
        data: {
          name: input.name,
          columns: input.columns,
          userId: ctx.auth.user.id,
        },
      });
    }),

  list: protectedProcedure
    .input(
      z.object({
        page: z.number().default(PAGINATION.DEFAULT_PAGE),
        pageSize: z
          .number()
          .min(PAGINATION.MIN_PAGE_SIZE)
          .max(PAGINATION.MAX_PAGE_SIZE)
          .default(PAGINATION.DEFAULT_PAGE_SIZE),
        search: z.string().default(""),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { page, pageSize, search } = input;

      const where = {
        userId: ctx.auth.user.id,
        name: { contains: search, mode: "insensitive" as const },
      };

      const [items, totalCount] = await Promise.all([
        prisma.table.findMany({
          where,
          orderBy: { updatedAt: "desc" },
          skip: (page - 1) * pageSize,
          take: pageSize,
          include: { _count: { select: { rows: true } } },
        }),
        prisma.table.count({ where }),
      ]);

      return {
        items,
        ...paginate(page, pageSize, totalCount),
      };
    }),

  get: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const table = await prisma.table.findFirst({
        where: { id: input.id, userId: ctx.auth.user.id },
        include: { _count: { select: { rows: true } } },
      });

      if (!table) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Table not found" });
      }

      return table;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(1, "Name is required").optional(),
        columns: tableColumnsSchema.optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await getOwnedTable(input.id, ctx.auth.user.id);

      return prisma.table.update({
        where: { id: input.id },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.columns !== undefined ? { columns: input.columns } : {}),
        },
      });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await getOwnedTable(input.id, ctx.auth.user.id);

      return prisma.table.delete({ where: { id: input.id } });
    }),

  addRow: protectedProcedure
    .input(
      z.object({
        tableId: z.string(),
        data: rowDataSchema.default({}),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await getOwnedTable(input.tableId, ctx.auth.user.id);

      return prisma.row.create({
        data: { tableId: input.tableId, data: input.data },
      });
    }),

  listRows: protectedProcedure
    .input(
      z.object({
        tableId: z.string(),
        page: z.number().default(PAGINATION.DEFAULT_PAGE),
        pageSize: z
          .number()
          .min(PAGINATION.MIN_PAGE_SIZE)
          .max(PAGINATION.MAX_PAGE_SIZE)
          .default(PAGINATION.DEFAULT_PAGE_SIZE),
      }),
    )
    .query(async ({ ctx, input }) => {
      await getOwnedTable(input.tableId, ctx.auth.user.id);

      const { page, pageSize } = input;
      const where = { tableId: input.tableId };

      const [items, totalCount] = await Promise.all([
        prisma.row.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
        prisma.row.count({ where }),
      ]);

      return {
        items,
        ...paginate(page, pageSize, totalCount),
      };
    }),

  updateRow: protectedProcedure
    .input(z.object({ rowId: z.string(), data: rowDataSchema }))
    .mutation(async ({ ctx, input }) => {
      await getOwnedRow(input.rowId, ctx.auth.user.id);

      return prisma.row.update({
        where: { id: input.rowId },
        data: { data: input.data },
      });
    }),

  deleteRow: protectedProcedure
    .input(z.object({ rowId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await getOwnedRow(input.rowId, ctx.auth.user.id);

      return prisma.row.delete({ where: { id: input.rowId } });
    }),
});
