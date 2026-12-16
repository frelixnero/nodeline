import { HydrateClient } from "@/trpc/server";
import { ErrorBoundary } from "react-error-boundary";
import { Suspense } from "react";
import { EscalationDetail } from "@/features/escalations/components/escalation-detail";
import {
  EscalationsError,
  EscalationsLoading,
} from "@/features/escalations/components/escalations";
import { prefetchEscalation } from "@/features/escalations/server/prefetch";

interface PageProps {
  params: Promise<{
    escalationId: string;
  }>;
}

const Page = async ({ params }: PageProps) => {
  const { escalationId } = await params;
  prefetchEscalation(escalationId);

  return (
    <div className="p-4 md:px-10 md:py-6 h-full">
      <div className="mx-auto max-w-3xl w-full flex flex-col gap-y-8 h-full">
        <HydrateClient>
          <ErrorBoundary fallback={<EscalationsError />}>
            <Suspense fallback={<EscalationsLoading />}>
              <EscalationDetail escalationId={escalationId} />
            </Suspense>
          </ErrorBoundary>
        </HydrateClient>
      </div>
    </div>
  );
};

export default Page;
