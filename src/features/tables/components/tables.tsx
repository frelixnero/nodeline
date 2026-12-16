"use client";

import { formatDistanceToNow } from "date-fns";
import { TableIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  EmptyView,
  EntityContainer,
  EntityHeader,
  EntityList,
  EntityListItem,
  EntityPagination,
  EntitySearch,
  ErrorView,
  LoadingView,
} from "@/components/entity-components";
import { UseEntitySearch } from "@/features/credentials/hooks/use-entity-search";
import type { Table } from "@/generated/prisma/browser";
import { useRemoveTable, useSuspenseTables } from "../hooks/use-tables";
import { useTablesParams } from "../hooks/use-tables-params";
import type { TableColumn } from "../types";
import { CreateTableDialog } from "./create-table-dialog";

export const TablesSearch = () => {
  const [params, setParams] = useTablesParams();
  const { searchValue, onSearchChange } = UseEntitySearch({
    params,
    setParams,
  });

  return (
    <EntitySearch
      value={searchValue}
      onChange={onSearchChange}
      placeholder="Search tables..."
    />
  );
};

export const TablesList = () => {
  const tables = useSuspenseTables();

  return (
    <EntityList
      items={tables.data.items}
      getKey={(table) => table.id}
      renderItem={(table) => <TableItem data={table} />}
      emptyView={<TablesEmpty />}
    />
  );
};

export const TablesHeader = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <EntityHeader
        title="Tables"
        description="Create and manage your data tables."
        onNew={() => setOpen(true)}
        newButtonLabel="New table"
      />
      <CreateTableDialog open={open} onOpenChange={setOpen} />
    </>
  );
};

export const TablesPagination = () => {
  const tables = useSuspenseTables();
  const [params, setParams] = useTablesParams();

  return (
    <EntityPagination
      disabled={tables.isPending}
      totalPages={tables.data.totalPages}
      page={tables.data.page}
      onPageChange={(page) => setParams({ ...params, page })}
    />
  );
};

export const TablesContainer = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <EntityContainer
      header={<TablesHeader />}
      search={<TablesSearch />}
      pagination={<TablesPagination />}
    >
      {children}
    </EntityContainer>
  );
};

export const TablesLoading = () => {
  return <LoadingView message="Loading tables..." />;
};

export const TablesError = () => {
  return <ErrorView message="Failed to load tables." />;
};

export const TablesEmpty = () => {
  const router = useRouter();

  return (
    <EmptyView
      onNew={() => router.push("/tables")}
      message="You haven't created any tables yet. Create a table to store workflow data."
    />
  );
};

type TableListItem = Table & { _count?: { rows: number } };

export const TableItem = ({ data }: { data: TableListItem }) => {
  const removeTable = useRemoveTable();
  const columns = (data.columns as TableColumn[]) ?? [];
  const rowCount = data._count?.rows ?? 0;

  return (
    <EntityListItem
      href={`/tables/${data.id}`}
      title={data.name}
      subtitle={
        <>
          {columns.length} column{columns.length === 1 ? "" : "s"} &bull;{" "}
          {rowCount} row{rowCount === 1 ? "" : "s"} &bull; Updated{" "}
          {formatDistanceToNow(data.updatedAt, { addSuffix: true })}
        </>
      }
      image={
        <div className="flex size-8 items-center justify-center rounded-md border bg-muted">
          <TableIcon className="size-4" />
        </div>
      }
      onRemove={() => removeTable.mutate({ id: data.id })}
      isRemoving={removeTable.isPending}
    />
  );
};
