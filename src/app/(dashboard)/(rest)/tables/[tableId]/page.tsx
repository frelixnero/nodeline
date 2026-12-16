import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { TableView } from "@/features/tables/components/table-detail";
import {
  TablesError,
  TablesLoading,
} from "@/features/tables/components/tables";
import { prefetchRows, prefetchTable } from "@/features/tables/server/prefetch";
import { HydrateClient } from "@/trpc/server";

interface PageProps {
  params: Promise<{
    tableId: string;
  }>;
}

const Page = async ({ params }: PageProps) => {
  const { tableId } = await params;
  prefetchTable(tableId);
  prefetchRows(tableId);

  return (
    <div className="h-full p-4 md:px-10 md:py-6">
      <div className="mx-auto flex h-full w-full max-w-5xl flex-col gap-y-8">
        <HydrateClient>
          <ErrorBoundary fallback={<TablesError />}>
            <Suspense fallback={<TablesLoading />}>
              <TableView tableId={tableId} />
            </Suspense>
          </ErrorBoundary>
        </HydrateClient>
      </div>
    </div>
  );
};

export default Page;
