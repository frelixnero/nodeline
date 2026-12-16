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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const formSchema = z.object({
  variableName: z
    .string()
    .min(1, { message: "Variable name is required" })
    .regex(/^[A-Za-z_][A-Za-z0-9_]*$/, {
      message:
        "Variable name must start with a letter or underscore and can only contain letters, numbers, and underscores.",
    }),
  title: z.string().optional(),
  leadVariable: z.string().optional(),
  condition: z.string().optional(),
  slackWebhook: z.string().optional(),
  discordWebhook: z.string().optional(),
  timeout: z.string().min(1, { message: "Timeout is required" }),
  retries: z.number().int().min(0).max(5),
});

export type EscalateFormValues = z.infer<typeof formSchema>;

interface EscalateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: EscalateFormValues) => void;
  defaultValues?: Partial<EscalateFormValues>;
  defaultVariableName?: string;
}

const TIMEOUT_OPTIONS = [
  { value: "1h", label: "1 hour" },
  { value: "24h", label: "24 hours" },
  { value: "3d", label: "3 days" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
];

export const EscalateDialog = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues = {},
  defaultVariableName = "",
}: EscalateDialogProps) => {
  const form = useForm<EscalateFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      variableName: defaultValues.variableName || defaultVariableName,
      title: defaultValues.title || "",
      leadVariable: defaultValues.leadVariable || "lead",
      condition: defaultValues.condition || "",
      slackWebhook: defaultValues.slackWebhook || "",
      discordWebhook: defaultValues.discordWebhook || "",
      timeout: defaultValues.timeout || "7d",
      retries: defaultValues.retries ?? 0,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        variableName: defaultValues.variableName || defaultVariableName,
        title: defaultValues.title || "",
        leadVariable: defaultValues.leadVariable || "lead",
        condition: defaultValues.condition || "",
        slackWebhook: defaultValues.slackWebhook || "",
        discordWebhook: defaultValues.discordWebhook || "",
        timeout: defaultValues.timeout || "7d",
        retries: defaultValues.retries ?? 0,
      });
    }
  }, [
    open,
    defaultVariableName,
    defaultValues.variableName,
    defaultValues.title,
    defaultValues.leadVariable,
    defaultValues.condition,
    defaultValues.slackWebhook,
    defaultValues.discordWebhook,
    defaultValues.timeout,
    defaultValues.retries,
    form,
  ]);

  const watchVariableName = form.watch("variableName") || "escalation";

  const handleSubmit = (values: EscalateFormValues) => {
    onSubmit(values);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Escalate</DialogTitle>
          <DialogDescription>
            Flag this lead for human review and pause the workflow until you
            approve or dismiss it in the inbox.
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
                      <Input placeholder="escalation" {...field} />
                    </FormControl>
                    <FormDescription>
                      Use this to reference the outcome:{" "}
                      {`{{${watchVariableName}.approved}}`}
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
                    <FormLabel>Title (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="{{lead.business_name}}" {...field} />
                    </FormControl>
                    <FormDescription>
                      Shown in the inbox and notifications. Supports Handlebars.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="leadVariable"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lead Variable</FormLabel>
                    <FormControl>
                      <Input placeholder="lead" {...field} />
                    </FormControl>
                    <FormDescription>
                      Context variable holding the lead (default: lead).
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="condition"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Condition (optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="{{classification.json.shouldEscalate}}"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Escalate only when this renders to a truthy value
                      (anything except false/0/no/empty). Leave blank to always
                      escalate.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="slackWebhook"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slack Webhook (optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://hooks.slack.com/services/..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="discordWebhook"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Discord Webhook (optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://discord.com/api/webhooks/..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="timeout"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Timeout</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TIMEOUT_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      If no decision is made, the workflow resumes as not
                      approved.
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
                      Retry notification sends on transient errors.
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
