import AsyncStorage from "@react-native-async-storage/async-storage";
import { BudgetCategory } from "../types/category";

const STORAGE_KEY = "@budgit/categories";

const createDefaultCategories = (): BudgetCategory[] => {
  const createdAt = new Date().toISOString();

  return [
    {
      id: "housing-bills",
      name: "Housing & Bills",
      icon: "house",
      color: "#7296D1",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    {
      id: "food-groceries",
      name: "Food & Groceries",
      icon: "utensils",
      color: "#159B76",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    {
      id: "transportation",
      name: "Transportation",
      icon: "car-front",
      color: "#E7A94B",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    {
      id: "utilities",
      name: "Utilities",
      icon: "zap",
      color: "#D19B55",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    {
      id: "healthcare",
      name: "Healthcare",
      icon: "heart-pulse",
      color: "#DB8585",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    {
      id: "personal-care",
      name: "Personal Care",
      icon: "sparkles",
      color: "#B58CCB",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    {
      id: "education",
      name: "Education",
      icon: "graduation-cap",
      color: "#5CABB7",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    {
      id: "entertainment",
      name: "Entertainment",
      icon: "clapperboard",
      color: "#C18C60",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    {
      id: "shopping",
      name: "Shopping",
      icon: "shopping-bag",
      color: "#B58CCB",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    {
      id: "family-dependants",
      name: "Family & Dependants",
      icon: "users",
      color: "#7296D1",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    {
      id: "debt-payments",
      name: "Debt Payments",
      icon: "credit-card",
      color: "#DB8585",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    {
      id: "savings",
      name: "Savings",
      icon: "piggy-bank",
      color: "#6D9C78",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    {
      id: "giving-donations",
      name: "Giving & Donations",
      icon: "hand-heart",
      color: "#C18C60",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    {
      id: "miscellaneous",
      name: "Miscellaneous",
      icon: "ellipsis",
      color: "#8C9991",
      isDefault: true,
      isActive: true,
      createdAt,
    },
    // Retained for compatibility with transactions from the previous Home screen.
    {
      id: "lifestyle",
      name: "Lifestyle",
      icon: "coffee",
      color: "#C18C60",
      isDefault: true,
      isActive: true,
      createdAt,
    },
  ];
};

export async function getCategories(): Promise<BudgetCategory[]> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);

    if (!stored) {
      const defaults = createDefaultCategories();
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }

    return JSON.parse(stored) as BudgetCategory[];
  } catch (error) {
    console.error("Unable to retrieve categories:", error);
    return createDefaultCategories();
  }
}

export async function saveCategories(
  categories: BudgetCategory[],
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
}

export async function addCategory(
  name: string,
  icon: string,
  color: string,
): Promise<BudgetCategory> {
  const categories = await getCategories();

  const cleanName = name.trim();

  if (!cleanName) {
    throw new Error("Category name is required.");
  }

  if (
    categories.some(
      (category) => category.name.toLowerCase() === cleanName.toLowerCase(),
    )
  ) {
    throw new Error("A category with this name already exists.");
  }

  const category: BudgetCategory = {
    id: `custom-${cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}`,
    name: cleanName,
    icon,
    color,
    isDefault: false,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  await saveCategories([...categories, category]);

  return category;
}

export async function updateCategory(
  id: string,
  updates: Partial<Pick<BudgetCategory, "name" | "icon" | "color">>,
): Promise<void> {
  const categories = await getCategories();

  const updated = categories.map((category) =>
    category.id === id ? { ...category, ...updates } : category,
  );

  await saveCategories(updated);
}

export async function archiveCategory(id: string): Promise<void> {
  const categories = await getCategories();

  await saveCategories(
    categories.map((category) =>
      category.id === id ? { ...category, isActive: false } : category,
    ),
  );
}

export async function restoreCategory(id: string): Promise<void> {
  const categories = await getCategories();

  await saveCategories(
    categories.map((category) =>
      category.id === id ? { ...category, isActive: true } : category,
    ),
  );
}
