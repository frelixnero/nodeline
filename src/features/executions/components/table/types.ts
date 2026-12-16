export const FILTER_OPERATORS = [
  "equals",
  "notEquals",
  "contains",
  "greaterThan",
  "lessThan",
] as const;

export type FilterOperator = (typeof FILTER_OPERATORS)[number];

export const FILTER_OPERATOR_LABELS: Record<FilterOperator, string> = {
  equals: "equals",
  notEquals: "not equals",
  contains: "contains",
  greaterThan: "greater than",
  lessThan: "less than",
};

export type TableFilter = Record<
  string,
  { operator: FilterOperator; value: string }
>;
