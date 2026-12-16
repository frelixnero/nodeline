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
import { Input } from "@/components/ui/input";

const formSchema = z.object({
  variableName: z
    .string()
    .min(1, { message: "Variable name is required" })
    .regex(/^[A-Za-z_][A-Za-z0-9_]*$/, {
      message:
        "Variable name must start with a letter or underscore and can only contain letters, numbers, and underscores.",
    }),
  title: z.string().optional(),
  recipient: z.string().optional(),
  amount: z.string().optional(),
  description: z.string().optional(),
  reference: z.string().optional(),
});

export type GenerateReceiptFormValues = z.infer<typeof formSchema>;

interface GenerateReceiptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: GenerateReceiptFormValues) => void;
  defaultValues?: Partial<GenerateReceiptFormValues>;
  defaultVariableName?: string;
}

export const GenerateReceiptDialog = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues = {},
  defaultVariableName = "",
}: GenerateReceiptDialogProps) => {
  const form = useForm<GenerateReceiptFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      variableName: defaultValues.variableName || defaultVariableName,
      title: defaultValues.title || "Receipt",
      recipient: defaultValues.recipient || "",
      amount: defaultValues.amount || "",
      description: defaultValues.description || "",
      reference: defaultValues.reference || "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        variableName: defaultValues.variableName || defaultVariableName,
        title: defaultValues.title || "Receipt",
        recipient: defaultValues.recipient || "",
        amount: defaultValues.amount || "",
        description: defaultValues.description || "",
        reference: defaultValues.reference || "",
      });
    }
  }, [
    open,
    defaultVariableName,
    defaultValues.variableName,
    defaultValues.title,
    defaultValues.recipient,
    defaultValues.amount,
    defaultValues.description,
    defaultValues.reference,
    form,
  ]);

  const watchVariableName = form.watch("variableName") || "myReceipt";

  const handleSubmit = (values: GenerateReceiptFormValues) => {
    onSubmit(values);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Generate Receipt</DialogTitle>
          <DialogDescription>
            Generate a PDF receipt from the workflow data.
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
                      <Input placeholder="myReceipt" {...field} />
                    </FormControl>
                    <FormDescription>
                      Reference the PDF in other nodes (e.g. Send Email):{" "}
                      {`{{${watchVariableName}.pdfBase64}}`}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Receipt" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="recipient"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recipient</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="{{paystack.customer.email}}"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Use {"{{variable}}"} to reference values from other nodes.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <Input placeholder="NGN {{paystack.amount}}" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input placeholder="Rent payment for June" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="reference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reference</FormLabel>
                    <FormControl>
                      <Input placeholder="{{paystack.reference}}" {...field} />
                    </FormControl>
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
