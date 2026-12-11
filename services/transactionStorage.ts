import AsyncStorage from "@react-native-async-storage/async-storage";
import { Transaction } from "../types/transaction";

const STORAGE_KEY = "@budgit/transactions";

// Keep old category names mapped to the same IDs used by categoryStorage.
const getCategoryId = (categoryName: string): string => {
  const normalized = categoryName.trim().toLowerCase();

  const knownCategories: Record<string, string> = {
    "housing & bills": "housing-bills",
    "food & groceries": "food-groceries",
    transportation: "transportation",
    utilities: "utilities",
    healthcare: "healthcare",
    "personal care": "personal-care",
    education: "education",
    entertainment: "entertainment",
    shopping: "shopping",
    "family & dependants": "family-dependants",
    "debt payments": "debt-payments",
    savings: "savings",
    "giving & donations": "giving-donations",
    miscellaneous: "miscellaneous",
    lifestyle: "lifestyle",
  };

  return (
    knownCategories[normalized] ||
    `custom-${normalized.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`
  );
};

export async function getTransactions(): Promise<Transaction[]> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);

    if (!stored) return [];

    const transactions = JSON.parse(stored) as Transaction[];

    // Add category IDs to older records without removing their original fields.
    const migrated = transactions.map((transaction) => ({
      ...transaction,
      categoryId: transaction.categoryId || getCategoryId(transaction.category),
    }));

    const needsMigration = transactions.some(
      (transaction, index) =>
        transaction.categoryId !== migrated[index].categoryId,
    );

    if (needsMigration) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    }

    return migrated;
  } catch (error) {
    console.error("Unable to retrieve transactions:", error);
    return [];
  }
}

export async function saveTransaction(transaction: Transaction): Promise<void> {
  const transactions = await getTransactions();

  const transactionToSave: Transaction = {
    ...transaction,
    categoryId: transaction.categoryId || getCategoryId(transaction.category),
  };

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([transactionToSave, ...transactions]),
  );
}
