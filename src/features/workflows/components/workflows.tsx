"use client";

import { useUpgradeModal } from "@/hooks/use-upgrade-modal";
import {
  useCreateWorkflow,
  useRemoveWorkflow,
  useSuspenseWorkflows,
} from "../hooks/use-workflow";
import {
  EmptyView,
  EntityContainer,
  EntityHeader,
  EntityPagination,
  EntitySearch,
  ErrorView,
  LoadingView,
} from "@/components/entity-components";
import { useRouter } from "next/navigation";
import { useWorkflowsParams } from "../hooks/use-workflows-params";
import { UseEntitySearch } from "../hooks/use-entity-search";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontalIcon, Trash2Icon, WorkflowIcon } from "lucide-react";
import type { NodeType } from "@/generated/prisma/browser";
import { NODE_TYPE_META } from "@/config/node-types";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

type WorkflowListItem = {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  nodeTypes: NodeType[];
  stats: { total: number; success: number; failed: number };
};

const MAX_NODE_BADGES = 3;

const NodeTypeSummary = ({ nodeTypes }: { nodeTypes: NodeType[] }) => {
  if (nodeTypes.length === 0) {
    return <p className="text-xs text-muted-foreground">No nodes yet</p>;
  }

  const visible = nodeTypes.slice(0, MAX_NODE_BADGES);
  const hidden = nodeTypes.slice(MAX_NODE_BADGES);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {visible.map((type) => {
        const meta = NODE_TYPE_META[type];
        const Icon = typeof meta.icon === "string" ? null : meta.icon;
        return (
          <span
            key={type}
            title={meta.label}
            className="inline-flex items-center gap-1 rounded-md border bg-muted/50 px-1.5 py-0.5 text-xs text-muted-foreground"
          >
            {Icon ? (
              <Icon className="size-3" />
            ) : (
              <img
                src={meta.icon as string}
                alt=""
                className="size-3 object-contain"
              />
            )}
            {meta.label}
          </span>
        );
      })}
      {hidden.length > 0 && (
        <span
          title={hidden.map((type) => NODE_TYPE_META[type].label).join(", ")}
          className="inline-flex items-center rounded-md border bg-muted/50 px-1.5 py-0.5 text-xs text-muted-foreground"
        >
          +{hidden.length} more
        </span>
      )}
    </div>
  );
};

const ExecutionStats = ({
  stats,
}: {
  stats: { total: number; success: number; failed: number };
}) => {
  return (
    <div className="mt-auto flex items-center gap-3 border-t pt-3 text-xs text-muted-foreground">
      <span title="Total runs">{stats.total} runs</span>
      <span className="inline-flex items-center gap-1" title="Successful runs">
        <span className="size-1.5 rounded-full bg-green-600" />
        {stats.success} succeeded
      </span>
      <span className="inline-flex items-center gap-1" title="Failed runs">
        <span className="size-1.5 rounded-full bg-red-600" />
        {stats.failed} failed
      </span>
    </div>
  );
};

export const WorkflowsSearch = () => {
  const [params, setParams] = useWorkflowsParams();
  const { searchValue, onSearchChange } = UseEntitySearch({
    params,
    setParams,
  });

  return (
    <EntitySearch
      value={searchValue}
      onChange={onSearchChange}
      placeholder="Search workflows..."
    />
  );
};

export const WorkflowsList = () => {
  const workflows = useSuspenseWorkflows();
  const items = workflows.data.items;

  if (items.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="mx-auto max-w-sm">
          <WorkflowsEmpty />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((workflow) => (
        <WorkflowsItems key={workflow.id} data={workflow} />
      ))}
    </div>
  );
};

export const WorkflowsHeader = ({ disabled }: { disabled: boolean }) => {
  const createWorkFlow = useCreateWorkflow();
  const { handleError, modal } = useUpgradeModal();
  const router = useRouter();

  const handleCreateWorkflow = () => {
    createWorkFlow.mutate(undefined, {
      onSuccess: (data) => {
        router.push(`/workflows/${data.id}`);
      },
      onError: (error) => {
        //  TO DO: Handle error properly, maybe show a toast notification or something
        handleError(error);
      },
    });
  };

  return (
    <>
      {modal}
      <EntityHeader
        title="Workflows"
        description="Create and manage your workflows here."
        onNew={handleCreateWorkflow}
        newButtonLabel="New Workflow"
        disabled={disabled}
        isCreating={createWorkFlow.isPending}
      />
    </>
  );
};

export const WorkflowsPagination = () => {
  const workflows = useSuspenseWorkflows();
  const [params, setParams] = useWorkflowsParams();

  return (
    <EntityPagination
      disabled={workflows.isPending}
      totalPages={workflows.data.totalPages}
      page={workflows.data.page}
      onPageChange={(page) => setParams({ ...params, page })}
    />
  );
};

export const WorkflowsContainer = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <EntityContainer
      header={<WorkflowsHeader disabled={false} />}
      search={<WorkflowsSearch />}
      pagination={<WorkflowsPagination />}
    >
      {children}
    </EntityContainer>
  );
};

export const WorkflowsLoading = () => {
  return <LoadingView message="Loading workflows..." />;
};

export const WorkflowsError = () => {
  return <ErrorView message="Failed to load workflows." />;
};

export const WorkflowsEmpty = () => {
  const router = useRouter();
  const createWorkFlow = useCreateWorkflow();
  const { handleError, modal } = useUpgradeModal();

  const handleCreate = () => {
    createWorkFlow.mutate(undefined, {
      onError: (error) => {
        handleError(error);
      },
      onSuccess: (data) => {
        router.push(`/workflows/${data.id}`);
      },
    });
  };

  return (
    <EmptyView
      onNew={handleCreate}
      message="No workflows found. Create  a workflow to get started."
    />
  );
};

export const WorkflowsItems = ({ data }: { data: WorkflowListItem }) => {
  const removeWorkflow = useRemoveWorkflow();

  const handleRemove = (event: {
    preventDefault: () => void;
    stopPropagation: () => void;
  }) => {
    event.preventDefault();
    event.stopPropagation();
    if (removeWorkflow.isPending) {
      return;
    }
    removeWorkflow.mutate({ id: data.id });
  };

  return (
    <Link href={`/workflows/${data.id}`} prefetch className="block h-full">
      <Card className="flex h-full flex-col gap-3 p-4 shadow-none hover:shadow cursor-pointer">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/50">
              <WorkflowIcon className="size-4 text-muted-foreground" />
            </div>
            <CardTitle
              className="truncate text-sm font-medium"
              title={data.name}
            >
              {data.name}
            </CardTitle>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="size-7 shrink-0"
                disabled={removeWorkflow.isPending}
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontalIcon className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              onClick={(e) => e.stopPropagation()}
            >
              <DropdownMenuItem
                onClick={handleRemove}
                disabled={removeWorkflow.isPending}
              >
                <Trash2Icon className="size-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <CardDescription className="text-xs">
          Updated {formatDistanceToNow(data.updatedAt, { addSuffix: true })}{" "}
          &bull; Created{" "}
          {formatDistanceToNow(data.createdAt, { addSuffix: true })}
        </CardDescription>

        <NodeTypeSummary nodeTypes={data.nodeTypes} />

        <ExecutionStats stats={data.stats} />
      </Card>
    </Link>
  );
};
