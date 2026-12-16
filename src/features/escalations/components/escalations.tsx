"use client";

import { formatDistanceToNow } from "date-fns";
import { CheckIcon, XIcon } from "lucide-react";
import Link from "next/link";
import {
  EmptyView,
  EntityContainer,
  EntityHeader,
  EntityPagination,
  ErrorView,
  LoadingView,
} from "@/components/entity-components";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { EscalationStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";
import {
  useResolveEscalation,
  useSuspenseEscalations,
} from "../hooks/use-escalations";
import { useEscalationsParams } from "../hooks/use-escalations-params";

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

const leadSummary = (lead: unknown, maxKeys = 3): string => {
  if (!lead || typeof lead !== "object") {
    return String(lead ?? "");
  }
  const entries = Object.entries(lead as Record<string, unknown>);
  if (entries.length === 0) {
    return "";
  }
  return entries
    .slice(0, maxKeys)
    .map(([key, value]) => `${key}: ${String(value)}`)
    .join(" · ");
};

export const EscalationsHeader = () => {
  return (
    <EntityHeader
      title="Inbox"
      description="Leads flagged for your review. Approve to continue the workflow."
    />
  );
};

const FILTERS: { value: EscalationStatus; label: string }[] = [
  { value: EscalationStatus.PENDING, label: "Pending" },
  { value: EscalationStatus.APPROVED, label: "Approved" },
  { value: EscalationStatus.DISMISSED, label: "Dismissed" },
  { value: EscalationStatus.TIMED_OUT, label: "Timed out" },
];

export const EscalationsFilter = () => {
  const [params, setParams] = useEscalationsParams();

  return (
    <div className="flex flex-wrap gap-2">
      {FILTERS.map((filter) => (
        <Button
          key={filter.value}
          size="sm"
          variant={params.status === filter.value ? "default" : "outline"}
          onClick={() =>
            setParams({ ...params, status: filter.value, page: 1 })
          }
        >
          {filter.label}
        </Button>
      ))}
    </div>
  );
};

export const EscalationsList = () => {
  const escalations = useSuspenseEscalations();
  const { approve, dismiss } = useResolveEscalation();

  if (escalations.data.items.length === 0) {
    return <EscalationsEmpty />;
  }

  return (
    <div className="flex flex-col gap-y-4">
      {escalations.data.items.map((escalation) => {
        const meta = STATUS_META[escalation.status];
        const isPending = escalation.status === EscalationStatus.PENDING;

        return (
          <Card key={escalation.id} className="p-4 shadow-none">
            <CardContent className="flex flex-row items-center justify-between gap-4 p-0">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base font-medium">
                    {escalation.title || "Escalation"}
                  </CardTitle>
                  <Badge className={cn("border-transparent", meta.className)}>
                    {meta.label}
                  </Badge>
                </div>
                {leadSummary(escalation.lead) && (
                  <CardDescription className="truncate text-xs">
                    {leadSummary(escalation.lead)}
                  </CardDescription>
                )}
                <CardDescription className="text-xs">
                  {escalation.workflow.name} ·{" "}
                  {formatDistanceToNow(escalation.createdAt, {
                    addSuffix: true,
                  })}
                </CardDescription>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {isPending && (
                  <>
                    <Button
                      size="sm"
                      onClick={() =>
                        approve.mutate({
                          escalationId: escalation.escalationId,
                        })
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
                        dismiss.mutate({
                          escalationId: escalation.escalationId,
                        })
                      }
                      disabled={dismiss.isPending}
                    >
                      <XIcon className="size-4" />
                      Dismiss
                    </Button>
                  </>
                )}
                <Button size="sm" variant="ghost" asChild>
                  <Link href={`/escalations/${escalation.id}`}>View</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export const EscalationsPagination = () => {
  const escalations = useSuspenseEscalations();
  const [params, setParams] = useEscalationsParams();

  return (
    <EntityPagination
      disabled={escalations.isPending}
      totalPages={escalations.data.totalPages}
      page={escalations.data.page}
      onPageChange={(page) => setParams({ ...params, page })}
    />
  );
};

export const EscalationsContainer = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <EntityContainer
      header={<EscalationsHeader />}
      search={<EscalationsFilter />}
      pagination={<EscalationsPagination />}
    >
      {children}
    </EntityContainer>
  );
};

export const EscalationsLoading = () => {
  return <LoadingView message="Loading inbox..." />;
};

export const EscalationsError = () => {
  return <ErrorView message="Failed to load the inbox." />;
};

export const EscalationsEmpty = () => {
  return (
    <EmptyView message="No escalations yet. Add an Escalate node to a workflow to flag leads for review." />
  );
};
