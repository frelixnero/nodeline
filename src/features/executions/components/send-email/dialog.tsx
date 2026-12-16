"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCredentialsType } from "@/features/credentials/hooks/use-credentials";
import { CredentialType } from "@/generated/prisma/enums";

const formSchema = z.object({
  variableName: z
    .string()
    .min(1, { message: "Variable name is required" })
    .regex(/^[A-Za-z_][A-Za-z0-9_]*$/, {
      message:
        "Variable name must start with a letter or underscore and can only contain letters, numbers, and underscores.",
    }),
  credentialId: z.string().min(1, "Credential is required"),
  from: z.string().optional(),
  to: z.string().min(1, { message: "Recipient is required" }),
  subject: z.string().min(1, { message: "Subject is required" }),
  html: z.string().min(1, { message: "Body is required" }),
  text: z.string().optional(),
  replyTo: z.string().optional(),
  listUnsubscribe: z.string().optional(),
  attachmentVariable: z.string().optional(),
  retries: z.number().int().min(0).max(5),
});

export type SendEmailFormValues = z.infer<typeof formSchema>;

interface SendEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: SendEmailFormValues) => void;
  defaultValues?: Partial<SendEmailFormValues>;
  defaultVariableName?: string;
}

export const SendEmailDialog = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues = {},
  defaultVariableName = "",
}: SendEmailDialogProps) => {
  const { data: credentials, isLoading: isLoadingCredentials } =
    useCredentialsType(CredentialType.RESEND);

  const form = useForm<SendEmailFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      variableName: defaultValues.variableName || defaultVariableName,
      credentialId: defaultValues.credentialId || "",
      from: defaultValues.from || "",
      to: defaultValues.to || "",
      subject: defaultValues.subject || "",
      html: defaultValues.html || "",
      text: defaultValues.text || "",
      replyTo: defaultValues.replyTo || "",
      listUnsubscribe: defaultValues.listUnsubscribe || "",
      attachmentVariable: defaultValues.attachmentVariable || "",
      retries: defaultValues.retries ?? 0,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        variableName: defaultValues.variableName || defaultVariableName,
        credentialId: defaultValues.credentialId || "",
        from: defaultValues.from || "",
        to: defaultValues.to || "",
        subject: defaultValues.subject || "",
        html: defaultValues.html || "",
        text: defaultValues.text || "",
        replyTo: defaultValues.replyTo || "",
        listUnsubscribe: defaultValues.listUnsubscribe || "",
        attachmentVariable: defaultValues.attachmentVariable || "",
        retries: defaultValues.retries ?? 0,
      });
    }
  }, [
    open,
    defaultVariableName,
    defaultValues.variableName,
    defaultValues.credentialId,
    defaultValues.from,
    defaultValues.to,
    defaultValues.subject,
    defaultValues.html,
    defaultValues.text,
    defaultValues.replyTo,
    defaultValues.listUnsubscribe,
    defaultValues.attachmentVariable,
    defaultValues.retries,
    form,
  ]);

  const watchVariableName = form.watch("variableName") || "myEmail";

  const handleSubmit = (values: SendEmailFormValues) => {
    onSubmit(values);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Send Email</DialogTitle>
          <DialogDescription>
            Configure the email node settings here.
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
                      <Input placeholder="myEmail" {...field} />
                    </FormControl>
                    <FormDescription>
                      Use this name to reference the result in other nodes:{" "}
                      {`{{${watchVariableName}.id}}`}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="credentialId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Resend Credential</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={isLoadingCredentials || !credentials?.length}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a credential" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {credentials?.map((credential) => (
                          <SelectItem key={credential.id} value={credential.id}>
                            <div className="flex items-center gap-2">
                              <Image
                                src="/logos/resend.svg"
                                alt="Resend"
                                width={16}
                                height={16}
                              />
                              {credential.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="from"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>From</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nodeline <onboarding@resend.dev>"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="to"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>To</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="customer@example.com or {{paystack.customer.email}}"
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
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Payment receipt {{paystack.reference}}"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="html"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Body (HTML)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="<p>Hello {{paystack.customer.first_name}},</p><p>Thank you for your payment.</p>"
                        className="min-h-[96px] font-mono text-sm"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      HTML body. Use {"{{variable}}"} for simple values or{" "}
                      {"{{json variable}}"} to stringify objects.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="text"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Body (Plain Text, optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Hello {{lead.business_name}},"
                        className="min-h-[72px] font-mono text-sm"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Plain-text fallback. Improves deliverability when sent
                      alongside HTML.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="replyTo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reply-To (optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="reply+{{leadRowId}}@reply.ositaogene.com"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Where replies are sent. Supports {"{{variable}}"} for
                      per-lead addresses.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="listUnsubscribe"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>List-Unsubscribe (optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="<mailto:osita@ositaogene.com?subject=unsubscribe>"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Added as a List-Unsubscribe header for compliance and
                      deliverability.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="attachmentVariable"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Attachment Variable (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="myReceipt" {...field} />
                    </FormControl>
                    <FormDescription>
                      Name of a variable holding {"{ pdfBase64, filename }"}{" "}
                      (e.g. from a Generate Receipt node).
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="retries"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Retries</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(Number(value))}
                      value={String(field.value ?? 0)}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {[0, 1, 2, 3, 4, 5].map((n) => (
                          <SelectItem key={n} value={String(n)}>
                            {n}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Retry this node up to this many times on transient errors.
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
