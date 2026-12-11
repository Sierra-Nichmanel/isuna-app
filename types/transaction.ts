export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;

  // Kept for compatibility and readable transaction displays.
  category: string;

  // Stable category reference for new and migrated transactions.
  categoryId?: string;

  date: string;
  note: string;
  createdAt: string;
}
