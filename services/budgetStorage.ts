import AsyncStorage from "@react-native-async-storage/async-storage";
import { MonthlyBudgetPlan } from "@/types/budget";

const STORAGE_KEY = "@budgit/monthly-budget-plans";

type BudgetPlans = Record<string, MonthlyBudgetPlan>;

const getAllPlans = async (): Promise<BudgetPlans> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return {};
    }

    return JSON.parse(stored) as BudgetPlans;
  } catch (error) {
    console.error("Unable to retrieve budget plans:", error);
    return {};
  }
};

export async function getMonthlyBudgetPlan(
  month: string,
): Promise<MonthlyBudgetPlan | null> {
  const plans = await getAllPlans();

  return plans[month] ?? null;
}

export async function saveMonthlyBudgetPlan(
  plan: MonthlyBudgetPlan,
): Promise<void> {
  if (
    !plan.month ||
    !Number.isFinite(plan.totalBudget) ||
    plan.totalBudget < 0
  ) {
    throw new Error("Invalid monthly budget plan.");
  }

  for (const amount of Object.values(plan.allocations)) {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new Error(
        "Category allocations must be valid non-negative amounts.",
      );
    }
  }

  const plans = await getAllPlans();

  plans[plan.month] = {
    ...plan,
    updatedAt: new Date().toISOString(),
  };

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
}

export async function deleteMonthlyBudgetPlan(month: string): Promise<void> {
  const plans = await getAllPlans();

  delete plans[month];

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
}
