import { credentialsRouter } from "@/features/credentials/server/routers";
import { escalationsRouter } from "@/features/escalations/server/routers";
import { ExecutionsRouter } from "@/features/executions/server/routers";
import { importsRouter } from "@/features/imports/server/routers";
import { tablesRouter } from "@/features/tables/server/routers";
import { workFlowsRouter } from "@/features/workflows/server/routers";
import { baseProcedure, createTRPCRouter, protectedProcedure } from "../init";

export const appRouter = createTRPCRouter({
  workflows: workFlowsRouter,
  credentials: credentialsRouter,
  executions: ExecutionsRouter,
  tables: tablesRouter,
  imports: importsRouter,
  escalations: escalationsRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
