import Handlebars from "handlebars";
import { NonRetriableError } from "inngest";
import { toNonRetriableError } from "@/features/executions/lib/ai-errors";
import type {
  NodeExecutor,
  WorkflowContext,
} from "@/features/executions/types";
import { tableChannel } from "@/inngest/channels/table";
import prisma from "@/lib/db";
import type { FilterOperator, TableFilter } from "./types";

Handlebars.registerHelper("json", (context) => {
  return new Handlebars.SafeString(JSON.stringify(context, null, 2));
});

type TableOperation = "insert" | "find";

type TableNodeData = {
  variableName?: string;
  operation?: TableOperation;
  tableId?: string;
  values?: Record<string, string>;
  filter?: TableFilter;
};

const compileTemplates = (
  templates: Record<string, string> | undefined,
  context: WorkflowContext,
): Record<string, string> => {
  const result: Record<string, string> = {};

  if (!templates) {
    return result;
  }

  for (const [key, template] of Object.entries(templates)) {
    if (!template) {
      continue;
    }
    result[key] = Handlebars.compile(template)(context);
  }

  return result;
};

const convertValue = (value: string, type: string | undefined): unknown => {
  if (type === "number") {
    return Number(value);
  }
  if (type === "boolean") {
    return value === "true";
  }
  return value;
};

const matchesFilter = (
  rowValue: unknown,
  operator: FilterOperator,
  value: string,
  type: string | undefined,
): boolean => {
  switch (operator) {
    case "contains":
      return String(rowValue ?? "")
        .toLowerCase()
        .includes(value.toLowerCase());
    case "greaterThan":
      return Number(rowValue) > Number(value);
    case "lessThan":
      return Number(rowValue) < Number(value);
    case "notEquals":
      return rowValue !== convertValue(value, type);
    default:
      return rowValue === convertValue(value, type);
  }
};

const compileFilters = (
  filters: TableFilter | Record<string, string> | undefined,
  context: WorkflowContext,
): Record<string, { operator: FilterOperator; value: string }> => {
  const result: Record<string, { operator: FilterOperator; value: string }> =
    {};

  if (!filters) {
    return result;
  }

  for (const [key, entry] of Object.entries(filters)) {
    if (typeof entry === "string") {
      if (!entry) {
        continue;
      }
      result[key] = {
        operator: "equals",
        value: Handlebars.compile(entry)(context),
      };
    } else {
      if (!entry.value) {
        continue;
      }
      result[key] = {
        operator: entry.operator,
        value: Handlebars.compile(entry.value)(context),
      };
    }
  }

  return result;
};

export const tableExecutor: NodeExecutor<TableNodeData> = async ({
  data,
  nodeId,
  context,
  userId,
  step,
  publish,
}) => {
  await publish(tableChannel().status({ nodeId, status: "loading" }));

  if (!data.tableId) {
    await publish(tableChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Table Node: No table selected");
  }

  if (!data.variableName) {
    await publish(tableChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Table Node: Variable Name is missing");
  }

  const tableId = data.tableId;
  const variableName = data.variableName;

  const table = await step.run(`get-table-${nodeId}`, () => {
    return prisma.table.findFirst({ where: { id: tableId, userId } });
  });

  if (!table) {
    await publish(tableChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Table Node: Table not found");
  }

  const operation = data.operation ?? "insert";

  try {
    let result: unknown;

    if (operation === "insert") {
      const values = compileTemplates(data.values, context);
      const created = await step.run(`table-insert-${nodeId}`, () => {
        return prisma.row.create({
          data: { tableId, data: values },
        });
      });
      result = { id: created.id, ...values };
    } else {
      const filter = compileFilters(data.filter, context);
      const columns = (table.columns ?? []) as Array<{
        key: string;
        type: string;
      }>;
      const typeByKey = new Map(
        columns.map((column) => [column.key, column.type]),
      );

      result = await step.run(`table-find-${nodeId}`, async () => {
        const rows = await prisma.row.findMany({
          where: { tableId },
          orderBy: { createdAt: "desc" },
          take: 100,
        });

        const matched = rows
          .map((row) => {
            const data = row.data as Record<string, unknown>;
            return { id: row.id, ...data } as Record<string, unknown>;
          })
          .filter((row) =>
            Object.entries(filter).every(([key, entry]) =>
              matchesFilter(
                row[key],
                entry.operator,
                entry.value,
                typeByKey.get(key),
              ),
            ),
          );

        return { rows: matched };
      });
    }

    await publish(tableChannel().status({ nodeId, status: "success" }));

    return {
      ...context,
      [variableName]: result,
    };
  } catch (error) {
    await publish(tableChannel().status({ nodeId, status: "error" }));
    throw toNonRetriableError(error);
  }
};
