"use client";

import { UploadIcon } from "lucide-react";
import Papa from "papaparse";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRunImport, useWorkflowsOptions } from "../hooks/use-imports";

export const CsvImport = () => {
  const [workflowId, setWorkflowId] = useState("");
  const [key, setKey] = useState("transaction");
  const [fileName, setFileName] = useState("");
  const [columns, setColumns] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, string>[]>([]);

  const runImport = useRunImport();
  const { data: workflows, isLoading: isLoadingWorkflows } =
    useWorkflowsOptions();

  const handleFile = (file: File | null) => {
    if (!file) {
      return;
    }

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        if (result.errors.length > 0) {
          toast.error("Failed to parse CSV. Check the file format.");
        }
        setFileName(file.name);
        setColumns(result.meta.fields ?? []);
        setRows(result.data);
      },
      error: () => {
        toast.error("Failed to read the CSV file.");
      },
    });
  };

  const handleRun = () => {
    runImport.mutate({ workflowId, key, rows });
  };

  const canRun = workflowId && rows.length > 0 && !runImport.isPending;

  return (
    <div className="flex flex-col gap-y-6">
      <div className="flex flex-col">
        <h1 className="text-lg font-semibold md:text-xl">CSV Import</h1>
        <p className="text-xs text-muted-foreground md:text-sm">
          Upload a CSV and run the workflow once per row (fan-out).
        </p>
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Import configuration</CardTitle>
          <CardDescription>
            Each row becomes a separate workflow execution with its data
            available at{" "}
            <code className="rounded bg-muted px-1 py-0.5">{`{{${key}}}`}</code>
            .
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-sm font-medium">Workflow</span>
            <Select
              value={workflowId}
              onValueChange={setWorkflowId}
              disabled={isLoadingWorkflows || !workflows?.items.length}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a workflow" />
              </SelectTrigger>
              <SelectContent>
                {workflows?.items.map((workflow) => (
                  <SelectItem key={workflow.id} value={workflow.id}>
                    {workflow.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <span className="text-sm font-medium">Data key</span>
            <Input
              value={key}
              onChange={(event) => setKey(event.target.value)}
              placeholder="transaction"
            />
            <p className="text-xs text-muted-foreground">
              Key under which each row&apos;s data is passed to the workflow
              (e.g.{" "}
              <code className="rounded bg-muted px-1 py-0.5">transaction</code>{" "}
              or <code className="rounded bg-muted px-1 py-0.5">paystack</code>
              ).
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="text-sm font-medium">CSV file</span>
            <div className="flex items-center gap-2">
              <Input
                type="file"
                accept=".csv,text/csv"
                onChange={(event) =>
                  handleFile(event.target.files?.[0] ?? null)
                }
              />
            </div>
            {fileName && (
              <p className="text-xs text-muted-foreground">
                {fileName} — {rows.length} row{rows.length === 1 ? "" : "s"}
              </p>
            )}
          </div>

          {columns.length > 0 && rows.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">
                Preview (first {Math.min(rows.length, 5)} of {rows.length}):
              </p>
              <div className="overflow-x-auto rounded-md border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs text-muted-foreground">
                      {columns.map((column) => (
                        <th key={column} className="px-3 py-2 font-medium">
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 5).map((row) => (
                      <tr
                        key={columns
                          .map((column) => `${column}:${row[column] ?? ""}`)
                          .join("|")}
                        className="border-b last:border-0"
                      >
                        {columns.map((column) => (
                          <td key={column} className="px-3 py-2">
                            {row[column] ?? ""}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <Button
            onClick={handleRun}
            disabled={!canRun}
            className="w-full gap-2"
          >
            <UploadIcon className="size-4" />
            {runImport.isPending ? "Importing..." : "Run import"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
