import { useQueryStates } from "nuqs";
import { escalationsParams } from "../params";

export const useEscalationsParams = () => {
  return useQueryStates(escalationsParams);
};
