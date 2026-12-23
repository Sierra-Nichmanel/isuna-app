import { useTourSectionReady } from "@/tour/TourFlow";
import { useFocusEffect, useRouter } from "expo-router";
import { useTourTarget } from "guideway";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  CarFront,
  ChevronRight,
  Coffee,
  CreditCard,
  Ellipsis,
  GraduationCap,
  HandHeart,
  HeartPulse,
  House,
  PiggyBank,
  Plus,
  ShoppingBag,
  Sparkles,
  Users,
  Utensils,
  Wallet,
  Zap,
} from "lucide-react-native";

import { Colors } from "@/constants/Colors";
import { Radius, Spacing } from "@/constants/spacing";
import { Typography } from "@/constants/typography";
import { BudgetCategory } from "@/types/category";
import { Transaction } from "@/types/transaction";

import { getMonthlyBudgetPlan } from "@/services/budgetStorage";
import { getCategories } from "@/services/categoryStorage";
import { getTransactions } from "@/services/transactionStorage";

import { useAppSettings } from "@/contexts/SettingsContext";
import { useAppTheme } from "@/contexts/ThemeContext";

const categoryIconMap: Record<string, React.ComponentType<any>> = {
  house: House,
  utensils: Utensils,
  "car-front": CarFront,
  zap: Zap,
  "heart-pulse": HeartPulse,
  sparkles: Sparkles,
  "graduation-cap": GraduationCap,
  "shopping-bag": ShoppingBag,
  users: Users,
  "credit-card": CreditCard,
  "piggy-bank": PiggyBank,
  "hand-heart": HandHeart,
  coffee: Coffee,
  ellipsis: Ellipsis,
};

const formatTransactionDate = (dateString: string) => {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
  });
};

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const getCurrentMonthLabel = () =>
  new Date().toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function HomeScreen() {
  const router = useRouter();

  const scrollRef = useRef<ScrollView>(null);
  const overviewTarget = useTourTarget("home-overview", { scrollRef });
  const quickActionsTarget = useTourTarget("home-quick-actions", { scrollRef });
  const budgetProgressTarget = useTourTarget("home-budget-progress", {
    scrollRef,
  });
  const spendingBreakdownTarget = useTourTarget("home-spending-breakdown", {
    scrollRef,
  });
  const recentActivityTarget = useTourTarget("home-recent-activity", {
    scrollRef,
  });

  const { theme, isDark } = useAppTheme();
  const { formatMoney } = useAppSettings();

  const styles = useMemo(() => createStyles(theme), [theme]);

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<BudgetCategory[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useTourSectionReady("home", !loading);

  const currentDate = new Date();
  const currentMonthKey = `${currentDate.getFullYear()}-${String(
    currentDate.getMonth() + 1,
  ).padStart(2, "0")}`;

  const loadDashboard = useCallback(async () => {
    try {
      const [savedTransactions, savedCategories, budgetPlan] =
        await Promise.all([
          getTransactions(),
          getCategories(),
          getMonthlyBudgetPlan(currentMonthKey),
        ]);

      setTransactions(savedTransactions ?? []);
      setCategories(savedCategories ?? []);
      setMonthlyBudget(budgetPlan?.totalBudget ?? 0);
    } catch (error) {
      console.error("Unable to load dashboard:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentMonthKey]);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard]),
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadDashboard();
  }, [loadDashboard]);

  const monthlyTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const date = new Date(transaction.date);

      return (
        !Number.isNaN(date.getTime()) &&
        date.getMonth() === currentDate.getMonth() &&
        date.getFullYear() === currentDate.getFullYear()
      );
    });
  }, [transactions, currentDate.getMonth(), currentDate.getFullYear()]);

  const totalIncome = useMemo(
    () =>
      monthlyTransactions
        .filter((transaction) => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0),
    [monthlyTransactions],
  );

  const totalExpenses = useMemo(
    () =>
      monthlyTransactions
        .filter((transaction) => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0),
    [monthlyTransactions],
  );

  const availableBalance = totalIncome - totalExpenses;

  const budgetPercentage =
    monthlyBudget > 0
      ? Math.min((totalExpenses / monthlyBudget) * 100, 100)
      : 0;

  const remainingBudget = monthlyBudget - totalExpenses;
  const isOverBudget = monthlyBudget > 0 && remainingBudget < 0;

  const activeCategories = useMemo(
    () => categories.filter((category) => category.isActive),
    [categories],
  );

  const categorySpending = useMemo(() => {
    return activeCategories
      .map((category) => {
        const spent = monthlyTransactions
          .filter(
            (transaction) =>
              transaction.type === "expense" &&
              (transaction.categoryId === category.id ||
                (!transaction.categoryId &&
                  transaction.category === category.name)),
          )
          .reduce((total, transaction) => total + transaction.amount, 0);

        return {
          ...category,
          spent,
        };
      })
      .filter((category) => category.spent > 0)
      .sort((a, b) => b.spent - a.spent)
      .slice(0, 4);
  }, [activeCategories, monthlyTransactions]);

  const totalCategorySpending = categorySpending.reduce(
    (total, category) => total + category.spent,
    0,
  );

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 4);
  }, [transactions]);

  const navigateToAdd = () => router.push("/(tabs)/add");
  const navigateToBudgets = () => router.push("/(tabs)/budgets");
  const navigateToInsights = () => router.push("/(tabs)/insights");

  const getCategoryIcon = (iconName: string) => {
    return categoryIconMap[iconName] ?? Ellipsis;
  };

  const getCategoryAllocation = (categoryId: string) => {
    // Allocations are displayed in the budget section when available.
    return categoryId;
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <ScrollView
        ref={scrollRef as any}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.monthLabel}>{getCurrentMonthLabel()}</Text>

            <Text style={styles.greeting}>{getGreeting()}</Text>

            <Text style={styles.headerSubtitle}>
              Here's your financial overview.
            </Text>
          </View>

          <View style={styles.logoMark}>
            <Wallet size={23} color={theme.primary} strokeWidth={2} />
          </View>
        </View>

        {/* Monthly budget overview */}
        <View ref={overviewTarget as any} collapsable={false}>
          <View style={styles.budgetCard}>
            <View style={styles.budgetCardHeader}>
              <View>
                <Text style={styles.budgetCardEyebrow}>
                  MONTHLY NET BALANCE
                </Text>
                <Text style={styles.balanceAmount}>
                  {formatMoney(availableBalance)}
                </Text>
              </View>

              <View style={styles.balanceIcon}>
                <Wallet size={22} color="#FFFFFF" strokeWidth={1.8} />
              </View>
            </View>

            <View style={styles.budgetCardDivider} />

            <View style={styles.balanceSummary}>
              <View style={styles.balanceSummaryItem}>
                <View style={styles.summaryLabelRow}>
                  <ArrowDownLeft size={15} color="#A8E8CF" />
                  <Text style={styles.summaryLabel}>Income</Text>
                </View>

                <Text style={styles.summaryAmount}>
                  {formatMoney(totalIncome)}
                </Text>
              </View>

              <View style={styles.summaryVerticalDivider} />

              <View style={styles.balanceSummaryItem}>
                <View style={styles.summaryLabelRow}>
                  <ArrowUpRight size={15} color="#F4B7B7" />
                  <Text style={styles.summaryLabel}>Expenses</Text>
                </View>

                <Text style={styles.summaryAmount}>
                  {formatMoney(totalExpenses)}
                </Text>
              </View>
            </View>

            <Text style={styles.balanceCardFooter}>
              Your income minus your expenses this month.
            </Text>
          </View>
        </View>

        {/* Quick actions */}
        <View ref={quickActionsTarget as any} collapsable={false}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Quick actions</Text>
            </View>

            <View style={styles.quickActions}>
              <Pressable
                onPress={navigateToAdd}
                style={({ pressed }) => [
                  styles.quickAction,
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.quickActionIcon, styles.expenseIcon]}>
                  <ArrowUpRight size={21} color={theme.danger} />
                </View>
                <Text style={styles.quickActionText}>Expense</Text>
              </Pressable>

              <Pressable
                onPress={navigateToAdd}
                style={({ pressed }) => [
                  styles.quickAction,
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.quickActionIcon, styles.incomeIcon]}>
                  <ArrowDownLeft size={21} color={theme.success} />
                </View>
                <Text style={styles.quickActionText}>Income</Text>
              </Pressable>

              <Pressable
                onPress={navigateToBudgets}
                style={({ pressed }) => [
                  styles.quickAction,
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.quickActionIcon, styles.budgetIcon]}>
                  <CalendarDays size={21} color={theme.primary} />
                </View>
                <Text style={styles.quickActionText}>Budgets</Text>
              </Pressable>

              <Pressable
                onPress={navigateToInsights}
                style={({ pressed }) => [
                  styles.quickAction,
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.quickActionIcon, styles.insightIcon]}>
                  <Sparkles size={21} color={theme.warning} />
                </View>
                <Text style={styles.quickActionText}>Insights</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Budget performance */}
        <View ref={budgetProgressTarget as any} collapsable={false}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Budget performance</Text>
                <Text style={styles.sectionSubtitle}>
                  Your spending against this month's budget
                </Text>
              </View>

              <Pressable
                onPress={navigateToBudgets}
                hitSlop={8}
                style={styles.seeAllButton}
              >
                <Text style={styles.seeAllText}>View</Text>
                <ChevronRight size={16} color={theme.primary} />
              </Pressable>
            </View>

            <View style={styles.contentCard}>
              {monthlyBudget > 0 ? (
                <>
                  <View style={styles.budgetAmountRow}>
                    <View>
                      <Text style={styles.cardEyebrow}>TOTAL SPENT</Text>
                      <Text style={styles.spentAmount}>
                        {formatMoney(totalExpenses)}
                      </Text>
                    </View>

                    <View style={styles.budgetLimitContainer}>
                      <Text style={styles.cardEyebrow}>BUDGET LIMIT</Text>
                      <Text style={styles.budgetLimit}>
                        {formatMoney(monthlyBudget)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${budgetPercentage}%`,
                          backgroundColor: isOverBudget
                            ? theme.danger
                            : theme.primary,
                        },
                      ]}
                    />
                  </View>

                  <View style={styles.budgetFooter}>
                    <Text style={styles.progressPercentage}>
                      {Math.round(
                        monthlyBudget > 0
                          ? (totalExpenses / monthlyBudget) * 100
                          : 0,
                      )}
                      % used
                    </Text>

                    <Text
                      style={[
                        styles.remainingAmount,
                        isOverBudget && { color: theme.danger },
                      ]}
                    >
                      {isOverBudget
                        ? `${formatMoney(Math.abs(remainingBudget))} over budget`
                        : `${formatMoney(remainingBudget)} remaining`}
                    </Text>
                  </View>
                </>
              ) : (
                <View style={styles.emptyBudget}>
                  <View style={styles.emptyBudgetIcon}>
                    <PiggyBank size={25} color={theme.primary} />
                  </View>

                  <View style={styles.emptyBudgetTextContainer}>
                    <Text style={styles.emptyBudgetTitle}>
                      No monthly budget yet
                    </Text>
                    <Text style={styles.emptyBudgetDescription}>
                      Set a budget to start tracking your spending.
                    </Text>
                  </View>

                  <Pressable
                    onPress={navigateToBudgets}
                    style={styles.createBudgetButton}
                  >
                    <Text style={styles.createBudgetButtonText}>Set up</Text>
                    <ChevronRight size={16} color="#FFFFFF" />
                  </Pressable>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Spending breakdown */}
        <View ref={spendingBreakdownTarget as any} collapsable={false}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Where your money goes</Text>
                <Text style={styles.sectionSubtitle}>
                  Your top spending categories
                </Text>
              </View>

              <Pressable
                onPress={navigateToInsights}
                hitSlop={8}
                style={styles.seeAllButton}
              >
                <Text style={styles.seeAllText}>Insights</Text>
                <ChevronRight size={16} color={theme.primary} />
              </Pressable>
            </View>

            <View style={styles.contentCard}>
              {categorySpending.length > 0 ? (
                <>
                  <View style={styles.categoryBar}>
                    {categorySpending.map((category, index) => {
                      const percentage =
                        totalCategorySpending > 0
                          ? (category.spent / totalCategorySpending) * 100
                          : 0;

                      return (
                        <View
                          key={category.id}
                          style={{
                            width: `${percentage}%`,
                            height: 9,
                            backgroundColor:
                              category.color ||
                              (index === 0
                                ? theme.primary
                                : theme.textTertiary),
                            borderRadius: Radius.full,
                            marginRight:
                              index === categorySpending.length - 1 ? 0 : 3,
                          }}
                        />
                      );
                    })}
                  </View>

                  <View style={styles.categoryList}>
                    {categorySpending.map((category) => {
                      const Icon = getCategoryIcon(category.icon);

                      return (
                        <View key={category.id} style={styles.categoryRow}>
                          <View
                            style={[
                              styles.categoryIcon,
                              {
                                backgroundColor:
                                  category.color || theme.primaryLight,
                              },
                            ]}
                          >
                            <Icon size={17} color="#FFFFFF" />
                          </View>

                          <View style={styles.categoryDetails}>
                            <Text style={styles.categoryName} numberOfLines={1}>
                              {category.name}
                            </Text>

                            <Text style={styles.categoryPercentage}>
                              {totalCategorySpending > 0
                                ? Math.round(
                                    (category.spent / totalCategorySpending) *
                                      100,
                                  )
                                : 0}
                              % of tracked spending
                            </Text>
                          </View>

                          <Text style={styles.categoryAmount}>
                            {formatMoney(category.spent)}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </>
              ) : (
                <View style={styles.emptyState}>
                  <View style={styles.emptyStateIcon}>
                    <ShoppingBag size={23} color={theme.textSecondary} />
                  </View>

                  <Text style={styles.emptyStateTitle}>
                    Nothing to break down yet
                  </Text>

                  <Text style={styles.emptyStateDescription}>
                    Your spending categories will appear here as you record
                    expenses.
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Recent transactions */}
        <View ref={recentActivityTarget as any} collapsable={false}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Recent activity</Text>
                <Text style={styles.sectionSubtitle}>
                  Your latest transactions
                </Text>
              </View>

              <Pressable
                onPress={navigateToInsights}
                hitSlop={8}
                style={styles.seeAllButton}
              >
                <Text style={styles.seeAllText}>View all</Text>
                <ChevronRight size={16} color={theme.primary} />
              </Pressable>
            </View>

            <View style={styles.contentCard}>
              {recentTransactions.length > 0 ? (
                recentTransactions.map((transaction, index) => {
                  const category = categories.find(
                    (item) =>
                      item.id === transaction.categoryId ||
                      item.name === transaction.category,
                  );

                  const Icon = category
                    ? getCategoryIcon(category.icon)
                    : Wallet;

                  const isIncome = transaction.type === "income";

                  return (
                    <View
                      key={transaction.id}
                      style={[
                        styles.transactionRow,
                        index === recentTransactions.length - 1 &&
                          styles.lastTransactionRow,
                      ]}
                    >
                      <View
                        style={[
                          styles.transactionIcon,
                          {
                            backgroundColor: isIncome
                              ? theme.primaryLight
                              : theme.background,
                          },
                        ]}
                      >
                        <Icon
                          size={19}
                          color={isIncome ? theme.success : theme.textSecondary}
                        />
                      </View>

                      <View style={styles.transactionDetails}>
                        <Text style={styles.transactionTitle} numberOfLines={1}>
                          {transaction.note?.trim() ||
                            transaction.category ||
                            (isIncome ? "Income" : "Expense")}
                        </Text>

                        <Text style={styles.transactionMeta}>
                          {transaction.category ||
                            (isIncome ? "Income" : "Expense")}
                          {"  ·  "}
                          {formatTransactionDate(transaction.date)}
                        </Text>
                      </View>

                      <Text
                        style={[
                          styles.transactionAmount,
                          {
                            color: isIncome ? theme.success : theme.text,
                          },
                        ]}
                      >
                        {isIncome ? "+" : "-"}
                        {formatMoney(transaction.amount)}
                      </Text>
                    </View>
                  );
                })
              ) : (
                <View style={styles.emptyState}>
                  <View style={styles.emptyStateIcon}>
                    <Wallet size={23} color={theme.textSecondary} />
                  </View>

                  <Text style={styles.emptyStateTitle}>
                    No transactions yet
                  </Text>

                  <Text style={styles.emptyStateDescription}>
                    Start recording your income and expenses to see your
                    activity here.
                  </Text>

                  <Pressable
                    onPress={navigateToAdd}
                    style={styles.emptyStateButton}
                  >
                    <Plus size={17} color="#FFFFFF" />
                    <Text style={styles.emptyStateButtonText}>
                      Add transaction
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerBrand}>FOCUS</Text>
          <Text style={styles.footerText}>Make every expense count.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof Colors.light) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.background,
    },

    scrollContent: {
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing.lg,
      paddingBottom: Spacing.xxxl,
    },

    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: Spacing.xxl,
    },

    headerText: {
      flex: 1,
    },

    monthLabel: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: theme.textSecondary,
      marginBottom: Spacing.xs,
    },

    greeting: {
      fontFamily: Typography.bold,
      fontSize: 27,
      color: theme.text,
      letterSpacing: -0.8,
    },

    headerSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: theme.textSecondary,
      marginTop: Spacing.xs,
    },

    logoMark: {
      width: 48,
      height: 48,
      borderRadius: Radius.lg,
      backgroundColor: theme.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },

    budgetCard: {
      backgroundColor: theme.primaryDark,
      borderRadius: Radius.xl,
      padding: Spacing.xxl,
      marginBottom: Spacing.xxxl,
    },

    budgetCardHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    budgetCardEyebrow: {
      fontFamily: Typography.semibold,
      fontSize: 10,
      letterSpacing: 1.2,
      color: "#C1EBDD",
      marginBottom: Spacing.sm,
    },

    balanceAmount: {
      fontFamily: Typography.extraBold,
      fontSize: 31,
      color: "#FFFFFF",
      letterSpacing: -1,
    },

    balanceIcon: {
      width: 45,
      height: 45,
      borderRadius: Radius.md,
      backgroundColor: "rgba(255,255,255,0.13)",
      alignItems: "center",
      justifyContent: "center",
    },

    budgetCardDivider: {
      height: 1,
      backgroundColor: "rgba(255,255,255,0.18)",
      marginVertical: Spacing.xl,
    },

    balanceSummary: {
      flexDirection: "row",
      alignItems: "center",
    },

    balanceSummaryItem: {
      flex: 1,
    },

    summaryLabelRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      marginBottom: Spacing.sm,
    },

    summaryLabel: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: "#D0E9DE",
    },

    summaryAmount: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: "#FFFFFF",
    },

    summaryVerticalDivider: {
      width: 1,
      height: 39,
      backgroundColor: "rgba(255,255,255,0.2)",
      marginHorizontal: Spacing.lg,
    },

    balanceCardFooter: {
      fontFamily: Typography.regular,
      fontSize: 11,
      color: "#C1EBDD",
      marginTop: Spacing.xl,
    },

    section: {
      marginBottom: Spacing.xxxl,
    },

    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: Spacing.lg,
    },

    sectionTitle: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: theme.text,
      letterSpacing: -0.3,
    },

    sectionSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 11,
      color: theme.textSecondary,
      marginTop: Spacing.xs,
    },

    quickActions: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: Spacing.sm,
    },

    quickAction: {
      flex: 1,
      alignItems: "center",
      gap: Spacing.sm,
    },

    quickActionIcon: {
      width: "100%",
      aspectRatio: 1,
      maxWidth: 68,
      borderRadius: Radius.lg,
      alignItems: "center",
      justifyContent: "center",
    },

    expenseIcon: {
      backgroundColor: theme.danger + "16",
    },

    incomeIcon: {
      backgroundColor: theme.primaryLight,
    },

    budgetIcon: {
      backgroundColor: theme.primaryLight,
    },

    insightIcon: {
      backgroundColor: theme.warning + "20",
    },

    quickActionText: {
      fontFamily: Typography.semibold,
      fontSize: 11,
      color: theme.text,
    },

    pressed: {
      opacity: 0.7,
      transform: [{ scale: 0.97 }],
    },

    seeAllButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
    },

    seeAllText: {
      fontFamily: Typography.semibold,
      fontSize: 12,
      color: theme.primary,
    },

    contentCard: {
      backgroundColor: theme.surface,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: theme.border,
      padding: Spacing.lg,
    },

    budgetAmountRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: Spacing.lg,
    },

    cardEyebrow: {
      fontFamily: Typography.semibold,
      fontSize: 9,
      letterSpacing: 0.8,
      color: theme.textSecondary,
      marginBottom: Spacing.xs,
    },

    spentAmount: {
      fontFamily: Typography.bold,
      fontSize: 21,
      color: theme.text,
    },

    budgetLimitContainer: {
      alignItems: "flex-end",
    },

    budgetLimit: {
      fontFamily: Typography.semibold,
      fontSize: 15,
      color: theme.textSecondary,
    },

    progressTrack: {
      width: "100%",
      height: 9,
      backgroundColor: theme.background,
      borderRadius: Radius.full,
      overflow: "hidden",
    },

    progressFill: {
      height: "100%",
      borderRadius: Radius.full,
    },

    budgetFooter: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: Spacing.md,
    },

    progressPercentage: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: theme.textSecondary,
    },

    remainingAmount: {
      fontFamily: Typography.semibold,
      fontSize: 11,
      color: theme.success,
    },

    emptyBudget: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
    },

    emptyBudgetIcon: {
      width: 43,
      height: 43,
      borderRadius: Radius.md,
      backgroundColor: theme.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },

    emptyBudgetTextContainer: {
      flex: 1,
    },

    emptyBudgetTitle: {
      fontFamily: Typography.semibold,
      fontSize: 13,
      color: theme.text,
    },

    emptyBudgetDescription: {
      fontFamily: Typography.regular,
      fontSize: 10,
      color: theme.textSecondary,
      marginTop: 3,
      lineHeight: 15,
    },

    createBudgetButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
      backgroundColor: theme.primary,
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.md,
      borderRadius: Radius.md,
    },

    createBudgetButtonText: {
      fontFamily: Typography.semibold,
      fontSize: 11,
      color: "#FFFFFF",
    },

    categoryBar: {
      flexDirection: "row",
      gap: 3,
      marginBottom: Spacing.xl,
    },

    categoryList: {
      gap: Spacing.lg,
    },

    categoryRow: {
      flexDirection: "row",
      alignItems: "center",
    },

    categoryIcon: {
      width: 36,
      height: 36,
      borderRadius: Radius.md,
      alignItems: "center",
      justifyContent: "center",
    },

    categoryDetails: {
      flex: 1,
      marginLeft: Spacing.md,
    },

    categoryName: {
      fontFamily: Typography.semibold,
      fontSize: 12,
      color: theme.text,
    },

    categoryPercentage: {
      fontFamily: Typography.regular,
      fontSize: 10,
      color: theme.textSecondary,
      marginTop: 3,
    },

    categoryAmount: {
      fontFamily: Typography.semibold,
      fontSize: 12,
      color: theme.text,
    },

    emptyState: {
      alignItems: "center",
      paddingVertical: Spacing.xl,
      paddingHorizontal: Spacing.md,
    },

    emptyStateIcon: {
      width: 48,
      height: 48,
      borderRadius: Radius.full,
      backgroundColor: theme.background,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: Spacing.md,
    },

    emptyStateTitle: {
      fontFamily: Typography.semibold,
      fontSize: 13,
      color: theme.text,
      textAlign: "center",
    },

    emptyStateDescription: {
      fontFamily: Typography.regular,
      fontSize: 11,
      lineHeight: 17,
      color: theme.textSecondary,
      textAlign: "center",
      marginTop: Spacing.xs,
      maxWidth: 250,
    },

    emptyStateButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      backgroundColor: theme.primary,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderRadius: Radius.md,
      marginTop: Spacing.lg,
    },

    emptyStateButtonText: {
      fontFamily: Typography.semibold,
      fontSize: 11,
      color: "#FFFFFF",
    },

    transactionRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingBottom: Spacing.md,
      marginBottom: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },

    lastTransactionRow: {
      paddingBottom: 0,
      marginBottom: 0,
      borderBottomWidth: 0,
    },

    transactionIcon: {
      width: 39,
      height: 39,
      borderRadius: Radius.md,
      alignItems: "center",
      justifyContent: "center",
    },

    transactionDetails: {
      flex: 1,
      marginLeft: Spacing.md,
      marginRight: Spacing.sm,
    },

    transactionTitle: {
      fontFamily: Typography.semibold,
      fontSize: 12,
      color: theme.text,
    },

    transactionMeta: {
      fontFamily: Typography.regular,
      fontSize: 10,
      color: theme.textSecondary,
      marginTop: 4,
    },

    transactionAmount: {
      fontFamily: Typography.bold,
      fontSize: 12,
    },

    footer: {
      alignItems: "center",
      paddingTop: Spacing.sm,
      paddingBottom: Spacing.xl,
    },

    footerBrand: {
      fontFamily: Typography.extraBold,
      fontSize: 13,
      letterSpacing: 2,
      color: theme.primary,
    },

    footerText: {
      fontFamily: Typography.regular,
      fontSize: 10,
      color: theme.textSecondary,
      marginTop: Spacing.xs,
    },
  });
