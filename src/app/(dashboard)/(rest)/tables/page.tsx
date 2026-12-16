import type { SearchParams } from "nuqs/server";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import {
  TablesContainer,
  TablesError,
  TablesList,
  TablesLoading,
} from "@/features/tables/components/tables";
import { tablesParamsLoader } from "@/features/tables/server/params-loader";
import { prefetchTables } from "@/features/tables/server/prefetch";
import { HydrateClient } from "@/trpc/server";

type Props = {
  searchParams: Promise<SearchParams>;
};

const Page = async ({ searchParams }: Props) => {
  const params = await tablesParamsLoader(searchParams);
  prefetchTables(params);

  return (
    <TablesContainer>
      <HydrateClient>
        <ErrorBoundary fallback={<TablesError />}>
          <Suspense fallback={<TablesLoading />}>
            <TablesList />
          </Suspense>
        </ErrorBoundary>
      </HydrateClient>
    </TablesContainer>
  );
};

export default Page;
