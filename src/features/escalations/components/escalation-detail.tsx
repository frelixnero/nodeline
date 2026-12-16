"use client";

import { formatDistanceToNow } from "date-fns";
import { CheckIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EscalationStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";
import {
  useResolveEscalation,
  useSuspenseEscalation,
} from "../hooks/use-escalations";

const STATUS_META: Record<
  EscalationStatus,
  { label: string; className: string }
> = {
  [EscalationStatus.PENDING]: {
    label: "Pending",
    className:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
  },
  [EscalationStatus.APPROVED]: {
    label: "Approved",
    className:
      "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200",
  },
  [EscalationStatus.DISMISSED]: {
    label: "Dismissed",
    className: "bg-muted text-muted-foreground",
  },
  [EscalationStatus.TIMED_OUT]: {
    label: "Timed out",
    className: "bg-muted text-muted-foreground",
  },
};

const renderLead = (lead: unknown) => {
  if (lead && typeof lead === "object" && Object.keys(lead).length > 0) {
    return (
      <pre className="overflow-x-auto rounded-md bg-muted p-4 text-xs">
        {JSON.stringify(lead, null, 2)}
      </pre>
    );
  }
  return (
    <p className="text-sm text-muted-foreground">No lead data captured.</p>
  );
};

export const EscalationDetail = ({
  escalationId,
}: {
  escalationId: string;
}) => {
  const { data } = useSuspenseEscalation(escalationId);
  const { approve, dismiss } = useResolveEscalation();
  const router = useRouter();

  const meta = STATUS_META[data.status];
  const isPending = data.status === EscalationStatus.PENDING;

  const goBack = () => router.push("/escalations");

  return (
    <div className="flex flex-col gap-y-6">
      <div className="flex items-center justify-between gap-4">
        <Button size="sm" variant="outline" asChild>
          <Link href="/escalations">Back to inbox</Link>
        </Button>
        {isPending && (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() =>
                approve.mutate(
                  { escalationId: data.escalationId },
                  { onSuccess: goBack },
                )
              }
              disabled={approve.isPending}
            >
              <CheckIcon className="size-4" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                dismiss.mutate(
                  { escalationId: data.escalationId },
                  { onSuccess: goBack },
                )
              }
              disabled={dismiss.isPending}
            >
              <XIcon className="size-4" />
              Dismiss
            </Button>
          </div>
        )}
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg">
              {data.title || "Escalation"}
            </CardTitle>
            <Badge className={cn("border-transparent", meta.className)}>
              {meta.label}
            </Badge>
          </div>
          <CardDescription>
            {data.workflow.name} · Created{" "}
            {formatDistanceToNow(data.createdAt, { addSuffix: true })}
            {data.resolvedAt &&
              ` · Resolved ${formatDistanceToNow(data.resolvedAt, { addSuffix: true })}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <h3 className="mb-2 text-sm font-medium">Lead</h3>
          {renderLead(data.lead)}
        </CardContent>
      </Card>
    </div>
  );
};
