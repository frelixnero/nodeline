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
  accountSid: z.string().min(1, { message: "Account SID is required" }),
  from: z.string().min(1, { message: "Sender number is required" }),
  to: z.string().min(1, { message: "Recipient is required" }),
  body: z.string().min(1, { message: "Message body is required" }),
  retries: z.number().int().min(0).max(5),
});

export type SendWhatsappFormValues = z.infer<typeof formSchema>;

interface SendWhatsappDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: SendWhatsappFormValues) => void;
  defaultValues?: Partial<SendWhatsappFormValues>;
  defaultVariableName?: string;
}

export const SendWhatsappDialog = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues = {},
  defaultVariableName = "",
}: SendWhatsappDialogProps) => {
  const { data: credentials, isLoading: isLoadingCredentials } =
    useCredentialsType(CredentialType.TWILIO);

  const form = useForm<SendWhatsappFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      variableName: defaultValues.variableName || defaultVariableName,
      credentialId: defaultValues.credentialId || "",
      accountSid: defaultValues.accountSid || "",
      from: defaultValues.from || "",
      to: defaultValues.to || "",
      body: defaultValues.body || "",
      retries: defaultValues.retries ?? 0,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        variableName: defaultValues.variableName || defaultVariableName,
        credentialId: defaultValues.credentialId || "",
        accountSid: defaultValues.accountSid || "",
        from: defaultValues.from || "",
        to: defaultValues.to || "",
        body: defaultValues.body || "",
        retries: defaultValues.retries ?? 0,
      });
    }
  }, [
    open,
    defaultVariableName,
    defaultValues.variableName,
    defaultValues.credentialId,
    defaultValues.accountSid,
    defaultValues.from,
    defaultValues.to,
    defaultValues.body,
    defaultValues.retries,
    form,
  ]);

  const watchVariableName = form.watch("variableName") || "myMessage";

  const handleSubmit = (values: SendWhatsappFormValues) => {
    onSubmit(values);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Send WhatsApp</DialogTitle>
          <DialogDescription>
            Send a WhatsApp message via Twilio.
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
                      <Input placeholder="myMessage" {...field} />
                    </FormControl>
                    <FormDescription>
                      Reference the result in other nodes:{" "}
                      {`{{${watchVariableName}.sid}}`}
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
                    <FormLabel>Twilio Credential</FormLabel>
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
                                src="/logos/twilio.svg"
                                alt="Twilio"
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
                name="accountSid"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Account SID</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="from"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>From (sender)</FormLabel>
                    <FormControl>
                      <Input placeholder="whatsapp:+14155238886" {...field} />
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
                    <FormLabel>To (recipient)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="+234… or {{whatsapp.fromPhone}}"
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
                name="body"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Hi {{whatsapp.profileName}}, thanks for your enquiry…"
                        className="min-h-[96px]"
                        {...field}
                      />
                    </FormControl>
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
