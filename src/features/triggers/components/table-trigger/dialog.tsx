"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTablesOptions } from "@/features/tables/hooks/use-tables";

const formSchema = z.object({
  tableId: z.string().min(1, "Table is required"),
});

export type TableTriggerFormValues = z.infer<typeof formSchema>;

interface TableTriggerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: TableTriggerFormValues) => void;
  defaultValues?: Partial<TableTriggerFormValues>;
}

export const TableTriggerDialog = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues = {},
}: TableTriggerDialogProps) => {
  const { data: tables, isLoading: isLoadingTables } = useTablesOptions();

  const form = useForm<TableTriggerFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tableId: defaultValues.tableId || "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        tableId: defaultValues.tableId || "",
      });
    }
  }, [open, defaultValues.tableId, form]);

  const handleSubmit = (values: TableTriggerFormValues) => {
    onSubmit(values);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>For Each Table Row</DialogTitle>
          <DialogDescription>
            Run this workflow once for every row in a table. Each row is exposed
            to downstream nodes as {`{{lead}}`}.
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
                name="tableId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lead Table</FormLabel>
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
                    <FormDescription>
                      Each row becomes a separate workflow execution.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
