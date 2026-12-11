export interface MonthlyBudgetPlan {
  month: string;
  totalBudget: number;
  allocations: Record<string, number>;
  updatedAt: string;
}
