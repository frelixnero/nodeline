import { useQueryStates } from "nuqs";
import { tablesParams } from "../params";

export const useTablesParams = () => {
  return useQueryStates(tablesParams);
};
