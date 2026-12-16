import { HydrateClient } from "@/trpc/server";
import { ErrorBoundary } from "react-error-boundary";
import { SearchParams } from "nuqs";
import { Suspense } from "react";
import {
  EscalationsContainer,
  EscalationsError,
  EscalationsList,
  EscalationsLoading,
} from "@/features/escalations/components/escalations";
import { escalationsParamsLoader } from "@/features/escalations/server/params-loader";
import { prefetchEscalations } from "@/features/escalations/server/prefetch";

type Props = {
  searchParams: Promise<SearchParams>;
};

const Page = async ({ searchParams }: Props) => {
  const params = await escalationsParamsLoader(searchParams);
  prefetchEscalations(params);

  return (
    <EscalationsContainer>
      <HydrateClient>
        <ErrorBoundary fallback={<EscalationsError />}>
          <Suspense fallback={<EscalationsLoading />}>
            <EscalationsList />
          </Suspense>
        </ErrorBoundary>
      </HydrateClient>
    </EscalationsContainer>
  );
};

export default Page;
