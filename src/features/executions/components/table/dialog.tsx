"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTablesOptions } from "@/features/tables/hooks/use-tables";
import type { TableColumn } from "@/features/tables/types";
import { useTRPC } from "@/trpc/client";
import {
  FILTER_OPERATOR_LABELS,
  FILTER_OPERATORS,
  type FilterOperator,
  type TableFilter,
} from "./types";

const formatPreviewCell = (value: unknown): string => {
  if (value === null || value === undefined || value === "") {
    return "—";
  }
  return String(value);
};

const formSchema = z.object({
  variableName: z
    .string()
    .min(1, { message: "Variable name is required" })
    .regex(/^[A-Za-z_][A-Za-z0-9_]*$/, {
      message:
        "Variable name must start with a letter or underscore and can only contain letters, numbers, and underscores.",
    }),
  operation: z.enum(["insert", "find"]),
  tableId: z.string().min(1, "Table is required"),
});

export type TableNodeFormValues = z.infer<typeof formSchema> & {
  values: Record<string, string>;
  filter: TableFilter;
};

interface TableNodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: TableNodeFormValues) => void;
  defaultValues?: Partial<TableNodeFormValues>;
  defaultVariableName?: string;
}

export const TableNodeDialog = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues = {},
  defaultVariableName = "",
}: TableNodeDialogProps) => {
  const trpc = useTRPC();
  const { data: tables, isLoading: isLoadingTables } = useTablesOptions();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      variableName: defaultValues.variableName || defaultVariableName,
      operation: defaultValues.operation || "insert",
      tableId: defaultValues.tableId || "",
    },
  });

  const watchOperation = form.watch("operation");
  const watchTableId = form.watch("tableId");

  const { data: table } = useQuery({
    ...trpc.tables.get.queryOptions({ id: watchTableId }),
    enabled: !!watchTableId,
  });
  const columns = (table?.columns as TableColumn[]) ?? [];

  const { data: sampleRows } = useQuery({
    ...trpc.tables.listRows.queryOptions({
      tableId: watchTableId,
      page: 1,
      pageSize: 5,
    }),
    enabled: !!watchTableId,
  });

  const [values, setValues] = useState<Record<string, string>>(
    defaultValues.values ?? {},
  );
  const [filter, setFilter] = useState<TableFilter>(defaultValues.filter ?? {});

  useEffect(() => {
    if (open) {
      form.reset({
        variableName: defaultValues.variableName || defaultVariableName,
        operation: defaultValues.operation || "insert",
        tableId: defaultValues.tableId || "",
      });
      setValues(defaultValues.values ?? {});
      setFilter(defaultValues.filter ?? {});
    }
  }, [
    open,
    defaultVariableName,
    defaultValues.variableName,
    defaultValues.operation,
    defaultValues.tableId,
    defaultValues.values,
    defaultValues.filter,
    form,
  ]);

  const watchVariableName = form.watch("variableName") || "myRow";

  const setValue = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const setFilterOperator = (key: string, operator: FilterOperator) => {
    setFilter((prev) => ({
      ...prev,
      [key]: { operator, value: prev[key]?.value ?? "" },
    }));
  };

  const setFilterValue = (key: string, value: string) => {
    setFilter((prev) => ({
      ...prev,
      [key]: { operator: prev[key]?.operator ?? "equals", value },
    }));
  };

  const handleSubmit = (formValues: z.infer<typeof formSchema>) => {
    onSubmit({
      ...formValues,
      values,
      filter,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Table</DialogTitle>
          <DialogDescription>
            Insert a row into a table or look up matching rows.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex min-h-0 flex-1 flex-col"
          >
            <DialogBody className="space-y-4">
              <FormField
                control={form.control}
                name="variableName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Variable Name</FormLabel>
                    <FormControl>
                      <Input placeholder="myRow" {...field} />
                    </FormControl>
                    <FormDescription>
                      Reference the result in other nodes:{" "}
                      {`{{${watchVariableName}.id}}`}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="operation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Operation</FormLabel>
                    <Select
                      onValueChange={(value) =>
                        field.onChange(value as "insert" | "find")
                      }
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="insert">Insert row</SelectItem>
                        <SelectItem value="find">Find rows</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tableId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Table</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={isLoadingTables || !tables?.items.length}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a table" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {tables?.items.map((table) => (
                          <SelectItem key={table.id} value={table.id}>
                            {table.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {watchTableId && columns.length > 0 && (
                <div className="space-y-3">
                  <p className="text-sm font-medium">
                    {watchOperation === "insert" ? "Values" : "Filter"}
                  </p>
                  {columns.map((column) => (
                    <div key={column.key} className="space-y-1.5">
                      <span className="text-xs text-muted-foreground">
                        {column.label} ({column.type})
                      </span>
                      {watchOperation === "insert" ? (
                        <Input
                          placeholder="{{paystack.customer.email}}"
                          value={values[column.key] ?? ""}
                          onChange={(event) =>
                            setValue(column.key, event.target.value)
                          }
                        />
                      ) : (
                        <div className="flex gap-2">
                          <Select
                            value={filter[column.key]?.operator ?? "equals"}
                            onValueChange={(value) =>
                              setFilterOperator(
                                column.key,
                                value as FilterOperator,
                              )
                            }
                          >
                            <SelectTrigger className="w-[130px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {FILTER_OPERATORS.map((operator) => (
                                <SelectItem key={operator} value={operator}>
                                  {FILTER_OPERATOR_LABELS[operator]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Input
                            className="flex-1"
                            placeholder="value"
                            value={filter[column.key]?.value ?? ""}
                            onChange={(event) =>
                              setFilterValue(column.key, event.target.value)
                            }
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {watchTableId && columns.length > 0 && (
                <div className="space-y-2 rounded-md border p-3">
                  <p className="text-xs font-medium">
                    Table data ({table?._count?.rows ?? 0} rows)
                  </p>
                  {sampleRows?.items.length ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b text-left text-muted-foreground">
                            {columns.map((column) => (
                              <th
                                key={column.key}
                                className="px-2 py-1 font-medium"
                              >
                                {column.label}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sampleRows.items.map((row) => (
                            <tr key={row.id} className="border-b last:border-0">
                              {columns.map((column) => (
                                <td key={column.key} className="px-2 py-1">
                                  {formatPreviewCell(
                                    (row.data as Record<string, unknown>)[
                                      column.key
                                    ],
                                  )}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No rows yet.
                    </p>
                  )}
                </div>
              )}
              {watchTableId && columns.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  This table has no columns defined yet.
                </p>
              )}
              {!watchTableId && (
                <p className="text-xs text-muted-foreground">
                  Select a table to configure its columns.
                </p>
              )}
            </DialogBody>
            <DialogFooter className="mt-4">
              <Button type="submit" className="w-full">
                Submit
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
