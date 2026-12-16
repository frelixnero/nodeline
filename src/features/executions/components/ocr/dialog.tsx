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
import { Textarea } from "@/components/ui/textarea";
import { useCredentialsType } from "@/features/credentials/hooks/use-credentials";
import { CredentialType } from "@/generated/prisma/enums";

const PROVIDER_LABELS: Record<string, string> = {
  [CredentialType.OPENAI]: "OpenAI",
  [CredentialType.ANTHROPIC]: "Anthropic",
  [CredentialType.GEMINI]: "Gemini",
};

const formSchema = z.object({
  variableName: z
    .string()
    .min(1, { message: "Variable name is required" })
    .regex(/^[A-Za-z_][A-Za-z0-9_]*$/, {
      message:
        "Variable name must start with a letter or underscore and can only contain letters, numbers, and underscores.",
    }),
  credentialId: z.string().min(1, "Credential is required"),
  model: z.string().optional(),
  image: z.string().min(1, { message: "Image is required" }),
  prompt: z.string().optional(),
  retries: z.number().int().min(0).max(5),
});

export type OcrFormValues = z.infer<typeof formSchema>;

interface OcrDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: OcrFormValues) => void;
  defaultValues?: Partial<OcrFormValues>;
  defaultVariableName?: string;
}

export const OcrDialog = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues = {},
  defaultVariableName = "",
}: OcrDialogProps) => {
  const openaiCreds = useCredentialsType(CredentialType.OPENAI);
  const anthropicCreds = useCredentialsType(CredentialType.ANTHROPIC);
  const geminiCreds = useCredentialsType(CredentialType.GEMINI);

  const credentials = [
    ...(openaiCreds.data ?? []),
    ...(anthropicCreds.data ?? []),
    ...(geminiCreds.data ?? []),
  ];
  const isLoading =
    openaiCreds.isLoading || anthropicCreds.isLoading || geminiCreds.isLoading;

  const form = useForm<OcrFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      variableName: defaultValues.variableName || defaultVariableName,
      credentialId: defaultValues.credentialId || "",
      model: defaultValues.model || "",
      image: defaultValues.image || "",
      prompt: defaultValues.prompt || "",
      retries: defaultValues.retries ?? 0,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        variableName: defaultValues.variableName || defaultVariableName,
        credentialId: defaultValues.credentialId || "",
        model: defaultValues.model || "",
        image: defaultValues.image || "",
        prompt: defaultValues.prompt || "",
        retries: defaultValues.retries ?? 0,
      });
    }
  }, [
    open,
    defaultVariableName,
    defaultValues.variableName,
    defaultValues.credentialId,
    defaultValues.model,
    defaultValues.image,
    defaultValues.prompt,
    defaultValues.retries,
    form,
  ]);

  const watchVariableName = form.watch("variableName") || "myOcr";

  const handleSubmit = (values: OcrFormValues) => {
    onSubmit(values);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>OCR</DialogTitle>
          <DialogDescription>
            Extract text from an image using AI vision.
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
                      <Input placeholder="myOcr" {...field} />
                    </FormControl>
                    <FormDescription>
                      Reference the result in other nodes:{" "}
                      {`{{${watchVariableName}.text}}`}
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
                    <FormLabel>AI Credential</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={isLoading || !credentials.length}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a credential" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {credentials.map((credential) => (
                          <SelectItem key={credential.id} value={credential.id}>
                            {PROVIDER_LABELS[credential.type] ??
                              credential.type}
                            {" — "}
                            {credential.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Any OpenAI, Anthropic, or Gemini credential.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="model"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Model (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. gpt-4o-mini" {...field} />
                    </FormControl>
                    <FormDescription>
                      Leave blank to use a vision-capable default.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://… or {{whatsapp.mediaUrl}}"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      A public image URL or a data URI. Use {"{{variable}}"} to
                      reference values from other nodes.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="prompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prompt (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Extract all the text from this image."
                        className="min-h-[72px]"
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
