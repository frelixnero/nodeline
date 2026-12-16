import { z } from "zod";

export const tableColumnTypeSchema = z.enum([
  "text",
  "number",
  "date",
  "boolean",
]);

export const tableColumnSchema = z.object({
  key: z
    .string()
    .min(1, "Column key is required")
    .regex(
      /^[A-Za-z_][A-Za-z0-9_]*$/,
      "Use letters, numbers, and underscores; start with a letter or underscore",
    ),
  label: z.string().min(1, "Column label is required"),
  type: tableColumnTypeSchema,
});

export type TableColumn = z.infer<typeof tableColumnSchema>;
export type TableColumnType = z.infer<typeof tableColumnTypeSchema>;

export const tableColumnsSchema = z.array(tableColumnSchema);

export const rowDataSchema = z.record(z.string(), z.any());
export type RowData = z.infer<typeof rowDataSchema>;
