"use client";

import { ArrowLeftIcon, PlusIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAddRow,
  useRemoveRow,
  useSuspenseRows,
  useSuspenseTable,
} from "../hooks/use-tables";
import type { TableColumn } from "../types";

const formatCell = (value: unknown, type: TableColumn["type"]) => {
  if (value === null || value === undefined || value === "") {
    return "—";
  }
  if (type === "boolean") {
    return value ? "Yes" : "No";
  }
  return String(value);
};

const convertValue = (raw: string, type: TableColumn["type"]): unknown => {
  if (raw === "") {
    return null;
  }
  switch (type) {
    case "number":
      return Number(raw);
    case "boolean":
      return raw === "true";
    default:
      return raw;
  }
};

export const TableView = ({ tableId }: { tableId: string }) => {
  const table = useSuspenseTable(tableId);
  const rows = useSuspenseRows(tableId);
  const removeRow = useRemoveRow(tableId);
  const [addOpen, setAddOpen] = useState(false);

  const columns = (table.data.columns as TableColumn[]) ?? [];
  const items = rows.data.items;

  return (
    <div className="flex flex-col gap-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link href="/tables">
            <ArrowLeftIcon className="size-4" />
            Tables
          </Link>
        </Button>
        <Button
          size="sm"
          onClick={() => setAddOpen(true)}
          disabled={columns.length === 0}
        >
          <PlusIcon className="size-4" />
          Add row
        </Button>
      </div>

      <div className="flex flex-col">
        <h1 className="text-lg font-semibold md:text-xl">{table.data.name}</h1>
        <p className="text-xs text-muted-foreground md:text-sm">
          {columns.length} column{columns.length === 1 ? "" : "s"} &bull;{" "}
          {rows.data.totalCount} row{rows.data.totalCount === 1 ? "" : "s"}
        </p>
      </div>

      <Card className="shadow-none">
        <CardContent className="p-0">
          {columns.length === 0 ? (
            <div className="p-6 text-sm text-muted-foreground">
              This table has no columns defined yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    {columns.map((column) => (
                      <th key={column.key} className="px-4 py-3 font-medium">
                        {column.label}
                        <span className="ml-1 text-[10px] uppercase text-muted-foreground/60">
                          {column.type}
                        </span>
                      </th>
                    ))}
                    <th className="w-10 px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td
                        colSpan={columns.length + 1}
                        className="px-4 py-6 text-center text-muted-foreground"
                      >
                        No rows yet. Click &quot;Add row&quot; to insert data.
                      </td>
                    </tr>
                  ) : (
                    items.map((row) => (
                      <tr key={row.id} className="border-b last:border-0">
                        {columns.map((column) => (
                          <td key={column.key} className="px-4 py-3">
                            {formatCell(
                              (row.data as Record<string, unknown>)[column.key],
                              column.type,
                            )}
                          </td>
                        ))}
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeRow.mutate({ rowId: row.id })}
                            disabled={removeRow.isPending}
                          >
                            <Trash2Icon className="size-4" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <AddRowDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        tableId={tableId}
        columns={columns}
      />
    </div>
  );
};

interface AddRowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tableId: string;
  columns: TableColumn[];
}

const AddRowDialog = ({
  open,
  onOpenChange,
  tableId,
  columns,
}: AddRowDialogProps) => {
  const addRow = useAddRow(tableId);
  const [values, setValues] = useState<Record<string, string>>({});

  const setValue = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = () => {
    const data: Record<string, unknown> = {};
    for (const column of columns) {
      data[column.key] = convertValue(values[column.key] ?? "", column.type);
    }
    addRow.mutate(
      { tableId, data },
      {
        onSuccess: () => {
          setValues({});
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Row</DialogTitle>
          <DialogDescription>Enter a value for each column.</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          {columns.map((column) => (
            <div key={column.key} className="space-y-1.5">
              <span className="text-sm font-medium">{column.label}</span>
              {column.type === "boolean" ? (
                <Select
                  value={values[column.key] ?? ""}
                  onValueChange={(value) => setValue(column.key, value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Yes</SelectItem>
                    <SelectItem value="false">No</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  type={
                    column.type === "number"
                      ? "number"
                      : column.type === "date"
                        ? "date"
                        : "text"
                  }
                  value={values[column.key] ?? ""}
                  onChange={(event) => setValue(column.key, event.target.value)}
                  placeholder={column.type}
                />
              )}
            </div>
          ))}
        </DialogBody>
        <DialogFooter className="mt-4">
          <Button
            onClick={handleSubmit}
            disabled={addRow.isPending}
            className="w-full"
          >
            {addRow.isPending ? "Adding..." : "Add row"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
