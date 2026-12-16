import { parseAsInteger, parseAsStringEnum } from "nuqs/server";
import { PAGINATION } from "@/config/constant";
import { EscalationStatus } from "@/generated/prisma/enums";

export const escalationsParams = {
  page: parseAsInteger
    .withDefault(PAGINATION.DEFAULT_PAGE)
    .withOptions({ clearOnDefault: true }),

  pageSize: parseAsInteger
    .withDefault(PAGINATION.DEFAULT_PAGE_SIZE)
    .withOptions({ clearOnDefault: true }),

  status: parseAsStringEnum<EscalationStatus>([
    EscalationStatus.PENDING,
    EscalationStatus.APPROVED,
    EscalationStatus.DISMISSED,
    EscalationStatus.TIMED_OUT,
  ]).withDefault(EscalationStatus.PENDING),
};
