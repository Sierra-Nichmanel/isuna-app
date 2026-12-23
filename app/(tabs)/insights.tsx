import { useFocusEffect } from "expo-router";
import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowUpRight as ArrowUp,
  ArrowUpRight,
  ChartNoAxesColumnIncreasing,
  ReceiptText,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react-native";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTourSectionReady } from "@/tour/TourFlow";
import { useTourTarget } from "guideway";

import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { useAppSettings } from "@/contexts/SettingsContext";
import { useAppTheme } from "@/contexts/ThemeContext";
import { getCategories } from "@/services/categoryStorage";
import { getTransactions } from "@/services/transactionStorage";
import { BudgetCategory } from "@/types/category";
import { Transaction } from "@/types/transaction";

type Period = "monthly" | "weekly";

type CategoryTotal = {
  id: string;
  name: string;
  amount: number;
  color: string;
  percentage: number;
};

const fallbackColors = [
  "#159B76",
  "#E8A23A",
  "#5B8DEF",
  "#C47BCE",
  "#E47765",
  "#54A9B8",
  "#8A9A5B",
  "#A58BCE",
];

const getValidDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const startOfDay = (date: Date) => {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
};

const startOfWeek = (date: Date) => {
  const result = startOfDay(date);
  const day = result.getDay();
  result.setDate(result.getDate() - (day === 0 ? 6 : day - 1));
  return result;
};

const addDays = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const addMonths = (date: Date, months: number) =>
  new Date(date.getFullYear(), date.getMonth() + months, 1);

const getMonthKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const formatDateRange = (start: Date, end: Date) => {
  const startLabel = start.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
  });
  const endLabel = addDays(end, -1).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
  });

  return `${startLabel} – ${endLabel}`;
};

const formatTransactionDate = (value: string) => {
  const date = getValidDate(value);

  if (!date) return "Unknown date";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
  });
};

export default function InsightsScreen() {
  const { theme, isDark } = useAppTheme();
  const { formatMoney, currencySymbol } = useAppSettings();

  const styles = useMemo(() => createStyles(theme), [theme]);

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<BudgetCategory[]>([]);
  const [period, setPeriod] = useState<Period>("monthly");
  const [loading, setLoading] = useState(true);

  // Guided tour targets
  const scrollRef = useRef<any>(null);

  const periodTarget = useTourTarget("insights-period", {
    scrollRef,
    index: 0,
  });

  const overviewTarget = useTourTarget("insights-overview", {
    scrollRef,
    index: 1,
  });

  const trendTarget = useTourTarget("insights-trend", {
    scrollRef,
    index: 2,
  });

  const cashflowTarget = useTourTarget("insights-cashflow", {
    scrollRef,
    index: 3,
  });

  const recommendationsTarget = useTourTarget("insights-recommendations", {
    scrollRef,
    index: 4,
  });

  const categoriesTarget = useTourTarget("insights-categories", {
    scrollRef,
    index: 5,
  });

  const activityTarget = useTourTarget("insights-activity", {
    scrollRef,
    index: 6,
  });

  const now = new Date();

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadData = async () => {
        try {
          const [savedTransactions, savedCategories] = await Promise.all([
            getTransactions(),
            getCategories(),
          ]);

          if (active) {
            setTransactions(savedTransactions);
            setCategories(savedCategories);
          }
        } catch (error) {
          console.error("Unable to load insights:", error);
        } finally {
          if (active) setLoading(false);
        }
      };

      loadData();

      return () => {
        active = false;
      };
    }, []),
  );

  useTourSectionReady("insights", !loading);

  const formatShortMoney = useCallback(
    (amount: number) => {
      const absolute = Math.abs(amount);

      if (absolute >= 1_000_000) {
        return `${currencySymbol}${(amount / 1_000_000).toFixed(1)}m`;
      }

      if (absolute >= 1_000) {
        return `${currencySymbol}${(amount / 1_000).toFixed(1)}k`;
      }

      return formatMoney(amount);
    },
    [currencySymbol, formatMoney],
  );

  const periodDates = useMemo(() => {
    if (period === "weekly") {
      const start = startOfWeek(now);
      const end = addDays(start, 7);
      const previousStart = addDays(start, -7);

      return {
        start,
        end,
        previousStart,
        previousEnd: start,
        label: "This week",
        range: formatDateRange(start, end),
      };
    }

    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const previousStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    return {
      start,
      end,
      previousStart,
      previousEnd: start,
      label: "This month",
      range: now.toLocaleDateString("en-NG", {
        month: "long",
        year: "numeric",
      }),
    };
  }, [period]);

  const analytics = useMemo(() => {
    const currentTransactions = transactions.filter((transaction) => {
      const date = getValidDate(transaction.date);
      return (
        date !== null && date >= periodDates.start && date < periodDates.end
      );
    });

    const previousTransactions = transactions.filter((transaction) => {
      const date = getValidDate(transaction.date);
      return (
        date !== null &&
        date >= periodDates.previousStart &&
        date < periodDates.previousEnd
      );
    });

    const calculateTotals = (items: Transaction[]) => {
      const income = items
        .filter((item) => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

      const expenses = items
        .filter((item) => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

      return {
        income,
        expenses,
        balance: income - expenses,
      };
    };

    const current = calculateTotals(currentTransactions);
    const previous = calculateTotals(previousTransactions);

    const categoryMap: Record<string, CategoryTotal> = {};

    currentTransactions
      .filter((transaction) => transaction.type === "expense")
      .forEach((transaction) => {
        const matched = categories.find((category) => {
          if (transaction.categoryId) {
            return category.id === transaction.categoryId;
          }

          return (
            category.name.toLowerCase() === transaction.category.toLowerCase()
          );
        });

        const id =
          transaction.categoryId ??
          matched?.id ??
          `legacy-${transaction.category.toLowerCase().trim()}`;

        if (!categoryMap[id]) {
          categoryMap[id] = {
            id,
            name: matched?.name ?? transaction.category,
            amount: 0,
            color:
              matched?.color ??
              fallbackColors[
                Object.keys(categoryMap).length % fallbackColors.length
              ],
            percentage: 0,
          };
        }

        categoryMap[id].amount += transaction.amount;
      });

    const categoryTotals = Object.values(categoryMap)
      .map((category) => ({
        ...category,
        percentage:
          current.expenses > 0 ? (category.amount / current.expenses) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    const recentTransactions = [...currentTransactions]
      .sort((a, b) => {
        return (
          (getValidDate(b.date)?.getTime() ?? 0) -
          (getValidDate(a.date)?.getTime() ?? 0)
        );
      })
      .slice(0, 5);

    const expenseDifference = current.expenses - previous.expenses;
    const expenseChange =
      previous.expenses > 0
        ? (expenseDifference / previous.expenses) * 100
        : null;

    return {
      ...current,
      previous,
      expenseDifference,
      expenseChange,
      transactionCount: currentTransactions.length,
      categories: categoryTotals,
      recentTransactions,
      largestCategory: categoryTotals[0] ?? null,
    };
  }, [transactions, categories, periodDates]);

  const monthlyTrend = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = addMonths(
        new Date(now.getFullYear(), now.getMonth(), 1),
        index - 5,
      );

      return {
        key: getMonthKey(date),
        label: date.toLocaleDateString("en-NG", { month: "short" }),
        year: date.getFullYear(),
        month: date.getMonth(),
      };
    });

    return months.map((month) => {
      const expenses = transactions
        .filter((transaction) => {
          if (transaction.type !== "expense") return false;

          const date = getValidDate(transaction.date);

          return (
            date !== null &&
            date.getFullYear() === month.year &&
            date.getMonth() === month.month
          );
        })
        .reduce((sum, transaction) => sum + transaction.amount, 0);

      return {
        ...month,
        expenses,
      };
    });
  }, [transactions]);

  const positiveCashFlowStreak = useMemo(() => {
    let streak = 0;

    for (let offset = 0; offset < 24; offset++) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = getMonthKey(date);

      const monthTransactions = transactions.filter((transaction) => {
        const transactionDate = getValidDate(transaction.date);
        return transactionDate !== null && getMonthKey(transactionDate) === key;
      });

      if (monthTransactions.length === 0) break;

      const income = monthTransactions
        .filter((transaction) => transaction.type === "income")
        .reduce((sum, transaction) => sum + transaction.amount, 0);

      const expenses = monthTransactions
        .filter((transaction) => transaction.type === "expense")
        .reduce((sum, transaction) => sum + transaction.amount, 0);

      if (income > expenses) {
        streak += 1;
      } else {
        break;
      }
    }

    return streak;
  }, [transactions]);

  const recommendation = useMemo(() => {
    if (analytics.transactionCount === 0) {
      return {
        title: "Start with a clear picture.",
        description:
          "Record your income and expenses to unlock useful observations about your spending habits.",
        tag: "GETTING STARTED",
      };
    }

    if (analytics.expenses === 0) {
      return {
        title: "Your spending picture is still empty.",
        description:
          "You've recorded activity in this period, but no expenses yet. Add expenses as they happen to see where your money goes.",
        tag: "TRACK YOUR SPENDING",
      };
    }

    const largest = analytics.largestCategory;

    if (largest && largest.percentage >= 40) {
      return {
        title: `${largest.name} is your biggest spending area.`,
        description: `${largest.percentage.toFixed(0)}% of your recorded expenses this period went to ${largest.name.toLowerCase()}. Reviewing this category may reveal opportunities to adjust your spending.`,
        tag: "CATEGORY OBSERVATION",
      };
    }

    if (analytics.expenseChange !== null && analytics.expenseChange > 10) {
      return {
        title: "Your spending has increased.",
        description: `You've recorded ${analytics.expenseChange.toFixed(0)}% more expenses than in the previous ${period === "weekly" ? "week" : "month"}. Review your recent transactions to understand what's driving the change.`,
        tag: "SPENDING TREND",
      };
    }

    if (analytics.expenseChange !== null && analytics.expenseChange < -10) {
      return {
        title: "Your spending is moving down.",
        description: `Your recorded expenses are ${Math.abs(analytics.expenseChange).toFixed(0)}% lower than in the previous ${period === "weekly" ? "week" : "month"}. Keep tracking to see whether this trend continues.`,
        tag: "POSITIVE TREND",
      };
    }

    return {
      title: "Keep building your financial picture.",
      description:
        "Your spending is spread across your recorded categories. Consistent tracking will make it easier to identify patterns over time.",
      tag: "KEEP TRACKING",
    };
  }, [analytics, period]);

  const maxTrendExpense = Math.max(
    ...monthlyTrend.map((month) => month.expenses),
    1,
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer} edges={["top"]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.loadingText}>Preparing your insights...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        ref={scrollRef as any}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>FINANCIAL AWARENESS</Text>
            <Text style={styles.title}>Insights</Text>
            <Text style={styles.subtitle}>
              A clearer view of your money habits.
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <ChartNoAxesColumnIncreasing size={21} color={theme.primary} />
          </View>
        </View>

        {/* Period selector */}
        <View
          ref={periodTarget as any}
          collapsable={false}
          style={styles.periodTabs}
        >
          <Pressable
            onPress={() => setPeriod("monthly")}
            style={[
              styles.periodTab,
              period === "monthly" && styles.periodTabActive,
            ]}
          >
            <Text
              style={[
                styles.periodTabText,
                period === "monthly" && styles.periodTabTextActive,
              ]}
            >
              Monthly
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setPeriod("weekly")}
            style={[
              styles.periodTab,
              period === "weekly" && styles.periodTabActive,
            ]}
          >
            <Text
              style={[
                styles.periodTabText,
                period === "weekly" && styles.periodTabTextActive,
              ]}
            >
              Weekly
            </Text>
          </Pressable>
        </View>

        {/* Spending overview */}
        <View style={styles.spendingCard}>
          <View
            ref={overviewTarget as any}
            collapsable={false}
            style={styles.spendingCardTop}
          >
            <View>
              <Text style={styles.cardEyebrow}>TOTAL SPENDING</Text>
              <Text style={styles.periodLabel}>{periodDates.range}</Text>
            </View>

            <View style={styles.spendingIcon}>
              <Wallet size={19} color="#FFFFFF" />
            </View>
          </View>

          <Text style={styles.spendingAmount}>
            {formatMoney(analytics.expenses)}
          </Text>

          <View style={styles.comparisonRow}>
            {analytics.expenseChange !== null ? (
              <>
                {analytics.expenseChange > 0 ? (
                  <View style={styles.changeIconNegative}>
                    <ArrowUp size={13} color="#FFB7A8" />
                  </View>
                ) : analytics.expenseChange < 0 ? (
                  <View style={styles.changeIconPositive}>
                    <ArrowDownRight size={13} color="#9DE5C7" />
                  </View>
                ) : (
                  <View style={styles.changeIconNeutral}>
                    <TrendingUp size={13} color="#D5E8DE" />
                  </View>
                )}

                <Text style={styles.comparisonText}>
                  {Math.abs(analytics.expenseChange).toFixed(1)}%{" "}
                  {analytics.expenseChange > 0
                    ? "more"
                    : analytics.expenseChange < 0
                      ? "less"
                      : "change"}{" "}
                  than previous {period === "weekly" ? "week" : "month"}
                </Text>
              </>
            ) : (
              <Text style={styles.comparisonText}>
                No previous-period spending to compare.
              </Text>
            )}
          </View>

          <View style={styles.spendingDivider} />

          <View style={styles.spendingStats}>
            <View style={styles.spendingStat}>
              <View style={styles.statLabelRow}>
                <ArrowDownLeft size={14} color="#A8E6C8" />
                <Text style={styles.statLabel}>INCOME</Text>
              </View>
              <Text style={styles.statAmount}>
                {formatShortMoney(analytics.income)}
              </Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.spendingStat}>
              <View style={styles.statLabelRow}>
                <ArrowUpRight size={14} color="#FFB7A8" />
                <Text style={styles.statLabel}>NET BALANCE</Text>
              </View>
              <Text style={styles.statAmount}>
                {formatShortMoney(analytics.balance)}
              </Text>
            </View>
          </View>
        </View>

        {/* Spending trend */}
        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>Spending trend</Text>
            <Text style={styles.sectionCaption}>
              Your expenses over the last six months
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <View
            ref={trendTarget as any}
            collapsable={false}
            style={styles.trendHeader}
          >
            <View>
              <Text style={styles.cardEyebrowMuted}>SIX-MONTH TOTAL</Text>
              <Text style={styles.trendTotal}>
                {formatMoney(
                  monthlyTrend.reduce((sum, month) => sum + month.expenses, 0),
                )}
              </Text>
            </View>

            <View style={styles.trendIcon}>
              <TrendingDown size={17} color={theme.primary} />
            </View>
          </View>

          {monthlyTrend.every((month) => month.expenses === 0) ? (
            <View style={styles.emptyChart}>
              <ChartNoAxesColumnIncreasing
                size={27}
                color={theme.textTertiary}
              />
              <Text style={styles.emptyTitle}>Your trend starts here</Text>
              <Text style={styles.emptyDescription}>
                Record expenses over time to see how your spending changes.
              </Text>
            </View>
          ) : (
            <View style={styles.trendChart}>
              {monthlyTrend.map((month, index) => {
                const height =
                  month.expenses > 0
                    ? Math.max((month.expenses / maxTrendExpense) * 112, 5)
                    : 3;

                const isCurrentMonth = index === monthlyTrend.length - 1;

                return (
                  <View key={month.key} style={styles.trendColumn}>
                    <Text style={styles.trendValue}>
                      {month.expenses > 0
                        ? formatShortMoney(month.expenses)
                        : ""}
                    </Text>

                    <View style={styles.trendBarArea}>
                      <View
                        style={[
                          styles.trendBar,
                          {
                            height,
                            backgroundColor: isCurrentMonth
                              ? theme.primary
                              : isDark
                                ? "#426B59"
                                : "#B7DCCB",
                          },
                        ]}
                      />
                    </View>

                    <Text
                      style={[
                        styles.trendMonth,
                        isCurrentMonth && styles.trendMonthActive,
                      ]}
                    >
                      {month.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}

          <View style={styles.chartFootnote}>
            <View style={styles.chartFootnoteDot} />
            <Text style={styles.chartFootnoteText}>
              {monthlyTrend.some((month) => month.expenses > 0)
                ? "Monthly recorded expenses"
                : "No expense history available yet"}
            </Text>
          </View>
        </View>

        {/* Positive cash flow */}
        <View
          ref={cashflowTarget as any}
          collapsable={false}
          style={styles.streakCard}
        >
          <View style={styles.streakIcon}>
            <Target size={20} color={theme.primary} />
          </View>

          <View style={styles.streakContent}>
            <Text style={styles.streakEyebrow}>POSITIVE CASH FLOW</Text>
            <Text style={styles.streakTitle}>
              {positiveCashFlowStreak > 0
                ? `${positiveCashFlowStreak} ${
                    positiveCashFlowStreak === 1 ? "month" : "months"
                  } in a row`
                : "Your next milestone starts here"}
            </Text>
            <Text style={styles.streakDescription}>
              {positiveCashFlowStreak > 0
                ? "Your recorded income has exceeded your expenses in consecutive months."
                : "Record income and expenses consistently to track months where you spend less than you earn."}
            </Text>
          </View>
        </View>

        {/* FOCUS recommendation */}
        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>A little perspective</Text>
            <Text style={styles.sectionCaption}>
              Observations from your recorded activity
            </Text>
          </View>
        </View>

        <View style={styles.aiCard}>
          <View
            ref={recommendationsTarget as any}
            collapsable={false}
            style={styles.aiHeader}
          >
            <View style={styles.aiIcon}>
              <Sparkles size={17} color={theme.primary} />
            </View>

            <Text style={styles.aiBrand}>FOCUS INSIGHTS</Text>

            <View style={styles.aiTag}>
              <Text style={styles.aiTagText}>{recommendation.tag}</Text>
            </View>
          </View>

          <Text style={styles.aiTitle}>{recommendation.title}</Text>
          <Text style={styles.aiDescription}>{recommendation.description}</Text>
        </View>

        {/* Category analysis */}
        <View
          ref={categoriesTarget as any}
          collapsable={false}
          style={styles.sectionHeading}
        >
          <View>
            <Text style={styles.sectionTitle}>Category analysis</Text>
            <Text style={styles.sectionCaption}>Where your money is going</Text>
          </View>

          <Text style={styles.categoryCount}>
            {analytics.categories.length}{" "}
            {analytics.categories.length === 1 ? "category" : "categories"}
          </Text>
        </View>

        <View style={styles.card}>
          {analytics.categories.length === 0 ? (
            <View style={styles.emptyCategories}>
              <ReceiptText size={27} color={theme.textTertiary} />
              <Text style={styles.emptyTitle}>No categories to analyse</Text>
              <Text style={styles.emptyDescription}>
                Your expense categories will appear here once you record
                spending.
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.categoryTotalRow}>
                <Text style={styles.cardEyebrowMuted}>TOTAL EXPENSES</Text>
                <Text style={styles.categoryTotal}>
                  {formatMoney(analytics.expenses)}
                </Text>
              </View>

              {analytics.categories.map((category) => (
                <View key={category.id} style={styles.categoryItem}>
                  <View style={styles.categoryInfo}>
                    <View
                      style={[
                        styles.categoryDot,
                        { backgroundColor: category.color },
                      ]}
                    />

                    <View style={styles.categoryNameContainer}>
                      <Text style={styles.categoryName}>{category.name}</Text>
                      <Text style={styles.categoryPercentage}>
                        {category.percentage.toFixed(1)}% of spending
                      </Text>
                    </View>

                    <Text style={styles.categoryAmount}>
                      {formatShortMoney(category.amount)}
                    </Text>
                  </View>

                  <View style={styles.categoryProgressTrack}>
                    <View
                      style={[
                        styles.categoryProgressFill,
                        {
                          width: `${category.percentage}%`,
                          backgroundColor: category.color,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </>
          )}
        </View>

        {/* Recent activity */}
        <View
          ref={activityTarget as any}
          collapsable={false}
          style={styles.sectionHeading}
        >
          <View>
            <Text style={styles.sectionTitle}>Recent activity</Text>
            <Text style={styles.sectionCaption}>{periodDates.label}</Text>
          </View>
        </View>

        <View style={styles.card}>
          {analytics.recentTransactions.length === 0 ? (
            <View style={styles.emptyCategories}>
              <ReceiptText size={27} color={theme.textTertiary} />
              <Text style={styles.emptyTitle}>Nothing recorded yet</Text>
              <Text style={styles.emptyDescription}>
                Transactions from this period will appear here.
              </Text>
            </View>
          ) : (
            analytics.recentTransactions.map((transaction, index) => (
              <View
                key={transaction.id}
                style={[
                  styles.transactionRow,
                  index === analytics.recentTransactions.length - 1 &&
                    styles.lastTransactionRow,
                ]}
              >
                <View
                  style={[
                    styles.transactionIcon,
                    transaction.type === "income"
                      ? styles.incomeTransactionIcon
                      : styles.expenseTransactionIcon,
                  ]}
                >
                  {transaction.type === "income" ? (
                    <ArrowDownLeft size={17} color={theme.primary} />
                  ) : (
                    <ArrowUpRight size={17} color={theme.danger} />
                  )}
                </View>

                <View style={styles.transactionDetails}>
                  <Text style={styles.transactionCategory}>
                    {transaction.category}
                  </Text>
                  <Text style={styles.transactionDate}>
                    {formatTransactionDate(transaction.date)}
                    {transaction.note ? ` · ${transaction.note}` : ""}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.transactionAmount,
                    transaction.type === "income" && styles.incomeAmount,
                  ]}
                >
                  {transaction.type === "income" ? "+" : "-"}
                  {formatShortMoney(transaction.amount)}
                </Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Your insights are calculated from the transactions you've recorded
            in FOCUS.
          </Text>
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

    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.background,
    },

    loadingText: {
      marginTop: 12,
      fontFamily: Typography.medium,
      fontSize: 12,
      color: theme.textSecondary,
    },

    container: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 42,
    },

    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 24,
    },

    eyebrow: {
      fontFamily: Typography.bold,
      fontSize: 9,
      letterSpacing: 1.5,
      color: theme.primary,
      marginBottom: 7,
    },

    title: {
      fontFamily: Typography.extraBold,
      fontSize: 29,
      letterSpacing: -1,
      color: theme.text,
    },

    subtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 5,
    },

    headerIcon: {
      width: 43,
      height: 43,
      borderRadius: 15,
      backgroundColor: theme.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },

    periodTabs: {
      flexDirection: "row",
      backgroundColor: theme.surface,
      borderRadius: 12,
      padding: 4,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 20,
    },

    periodTab: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 11,
      borderRadius: 9,
    },

    periodTabActive: {
      backgroundColor: theme.primary,
    },

    periodTabText: {
      fontFamily: Typography.semibold,
      fontSize: 11,
      color: theme.textSecondary,
    },

    periodTabTextActive: {
      color: "#FFFFFF",
    },

    spendingCard: {
      backgroundColor: isDarkColor(theme) ? "#192F27" : "#123D30",
      borderRadius: 21,
      padding: 21,
      marginBottom: 28,
    },

    spendingCardTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },

    cardEyebrow: {
      fontFamily: Typography.bold,
      fontSize: 9,
      letterSpacing: 1.1,
      color: "#B7D9CA",
    },

    periodLabel: {
      fontFamily: Typography.medium,
      fontSize: 10,
      color: "#B7D9CA",
      marginTop: 5,
    },

    spendingIcon: {
      width: 37,
      height: 37,
      borderRadius: 12,
      backgroundColor: "#FFFFFF20",
      alignItems: "center",
      justifyContent: "center",
    },

    spendingAmount: {
      fontFamily: Typography.extraBold,
      fontSize: 31,
      letterSpacing: -1,
      color: "#FFFFFF",
      marginTop: 20,
    },

    comparisonRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 9,
      minHeight: 20,
    },

    changeIconNegative: {
      width: 21,
      height: 21,
      borderRadius: 7,
      backgroundColor: "#FFFFFF18",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 7,
    },

    changeIconPositive: {
      width: 21,
      height: 21,
      borderRadius: 7,
      backgroundColor: "#FFFFFF18",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 7,
    },

    changeIconNeutral: {
      width: 21,
      height: 21,
      borderRadius: 7,
      backgroundColor: "#FFFFFF18",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 7,
    },

    comparisonText: {
      fontFamily: Typography.medium,
      fontSize: 10,
      color: "#D5E8DE",
      flexShrink: 1,
    },

    spendingDivider: {
      height: 1,
      backgroundColor: "#FFFFFF25",
      marginVertical: 19,
    },

    spendingStats: {
      flexDirection: "row",
      alignItems: "center",
    },

    spendingStat: {
      flex: 1,
    },

    statLabelRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 7,
    },

    statLabel: {
      fontFamily: Typography.bold,
      fontSize: 8,
      letterSpacing: 0.8,
      color: "#B7D9CA",
    },

    statAmount: {
      fontFamily: Typography.bold,
      fontSize: 15,
      color: "#FFFFFF",
    },

    statDivider: {
      width: 1,
      height: 35,
      backgroundColor: "#FFFFFF30",
      marginHorizontal: 18,
    },

    sectionHeading: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 13,
      marginTop: 2,
    },

    sectionTitle: {
      fontFamily: Typography.bold,
      fontSize: 16,
      letterSpacing: -0.3,
      color: theme.text,
    },

    sectionCaption: {
      fontFamily: Typography.regular,
      fontSize: 10,
      color: theme.textSecondary,
      marginTop: 4,
    },

    card: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 17,
      padding: 17,
      marginBottom: 25,
    },

    trendHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 19,
    },

    cardEyebrowMuted: {
      fontFamily: Typography.bold,
      fontSize: 8,
      letterSpacing: 0.9,
      color: theme.textTertiary,
    },

    trendTotal: {
      fontFamily: Typography.bold,
      fontSize: 19,
      color: theme.text,
      marginTop: 5,
    },

    trendIcon: {
      width: 34,
      height: 34,
      borderRadius: 11,
      backgroundColor: theme.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },

    trendChart: {
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
      height: 157,
      gap: 8,
    },

    trendColumn: {
      flex: 1,
      height: "100%",
      alignItems: "center",
      justifyContent: "flex-end",
    },

    trendValue: {
      fontFamily: Typography.medium,
      fontSize: 8,
      color: theme.textSecondary,
      marginBottom: 7,
      minHeight: 11,
    },

    trendBarArea: {
      height: 116,
      width: "100%",
      justifyContent: "flex-end",
      alignItems: "center",
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },

    trendBar: {
      width: "65%",
      maxWidth: 28,
      minHeight: 3,
      borderTopLeftRadius: 6,
      borderTopRightRadius: 6,
    },

    trendMonth: {
      fontFamily: Typography.medium,
      fontSize: 9,
      color: theme.textTertiary,
      marginTop: 9,
    },

    trendMonthActive: {
      fontFamily: Typography.bold,
      color: theme.primary,
    },

    chartFootnote: {
      flexDirection: "row",
      alignItems: "center",
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: 13,
      marginTop: 15,
      gap: 7,
    },

    chartFootnoteDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: theme.primary,
    },

    chartFootnoteText: {
      fontFamily: Typography.regular,
      fontSize: 9,
      color: theme.textSecondary,
    },

    emptyChart: {
      alignItems: "center",
      paddingVertical: 22,
      paddingHorizontal: 15,
    },

    emptyCategories: {
      alignItems: "center",
      paddingVertical: 25,
      paddingHorizontal: 12,
    },

    emptyTitle: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: theme.text,
      marginTop: 11,
    },

    emptyDescription: {
      fontFamily: Typography.regular,
      fontSize: 10,
      lineHeight: 16,
      color: theme.textSecondary,
      textAlign: "center",
      marginTop: 6,
    },

    streakCard: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 13,
      padding: 16,
      borderRadius: 16,
      backgroundColor: theme.primaryLight,
      marginBottom: 27,
    },

    streakIcon: {
      width: 39,
      height: 39,
      borderRadius: 12,
      backgroundColor: theme.surface,
      alignItems: "center",
      justifyContent: "center",
    },

    streakContent: {
      flex: 1,
    },

    streakEyebrow: {
      fontFamily: Typography.bold,
      fontSize: 8,
      letterSpacing: 0.9,
      color: theme.primary,
    },

    streakTitle: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: theme.text,
      marginTop: 5,
    },

    streakDescription: {
      fontFamily: Typography.regular,
      fontSize: 10,
      lineHeight: 16,
      color: theme.textSecondary,
      marginTop: 5,
    },

    aiCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 17,
      padding: 17,
      marginBottom: 27,
    },

    aiHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 16,
    },

    aiIcon: {
      width: 31,
      height: 31,
      borderRadius: 10,
      backgroundColor: theme.primaryLight,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 9,
    },

    aiBrand: {
      fontFamily: Typography.bold,
      fontSize: 9,
      letterSpacing: 0.8,
      color: theme.text,
    },

    aiTag: {
      marginLeft: "auto",
      backgroundColor: theme.primaryLight,
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: 20,
    },

    aiTagText: {
      fontFamily: Typography.bold,
      fontSize: 7,
      letterSpacing: 0.4,
      color: theme.primary,
    },

    aiTitle: {
      fontFamily: Typography.bold,
      fontSize: 16,
      lineHeight: 23,
      color: theme.text,
    },

    aiDescription: {
      fontFamily: Typography.regular,
      fontSize: 11,
      lineHeight: 18,
      color: theme.textSecondary,
      marginTop: 8,
    },

    categoryCount: {
      fontFamily: Typography.medium,
      fontSize: 9,
      color: theme.textTertiary,
    },

    categoryTotalRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 14,
    },

    categoryTotal: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: theme.text,
    },

    categoryItem: {
      marginTop: 13,
    },

    categoryInfo: {
      flexDirection: "row",
      alignItems: "center",
    },

    categoryDot: {
      width: 9,
      height: 9,
      borderRadius: 5,
      marginRight: 11,
    },

    categoryNameContainer: {
      flex: 1,
    },

    categoryName: {
      fontFamily: Typography.semibold,
      fontSize: 11,
      color: theme.text,
    },

    categoryPercentage: {
      fontFamily: Typography.regular,
      fontSize: 9,
      color: theme.textSecondary,
      marginTop: 3,
    },

    categoryAmount: {
      fontFamily: Typography.bold,
      fontSize: 11,
      color: theme.text,
    },

    categoryProgressTrack: {
      height: 6,
      borderRadius: 10,
      backgroundColor: theme.background,
      overflow: "hidden",
      marginTop: 9,
      marginLeft: 20,
    },

    categoryProgressFill: {
      height: "100%",
      borderRadius: 10,
    },

    transactionRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },

    lastTransactionRow: {
      borderBottomWidth: 0,
      paddingBottom: 2,
    },

    transactionIcon: {
      width: 37,
      height: 37,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 11,
    },

    incomeTransactionIcon: {
      backgroundColor: theme.primaryLight,
    },

    expenseTransactionIcon: {
      backgroundColor: isDarkColor(theme) ? "#452B2B" : "#FBECEA",
    },

    transactionDetails: {
      flex: 1,
    },

    transactionCategory: {
      fontFamily: Typography.semibold,
      fontSize: 11,
      color: theme.text,
    },

    transactionDate: {
      fontFamily: Typography.regular,
      fontSize: 9,
      color: theme.textSecondary,
      marginTop: 4,
    },

    transactionAmount: {
      fontFamily: Typography.bold,
      fontSize: 11,
      color: theme.danger,
    },

    incomeAmount: {
      color: theme.primary,
    },

    footer: {
      paddingTop: 2,
      paddingBottom: 12,
    },

    footerText: {
      fontFamily: Typography.regular,
      fontSize: 9,
      lineHeight: 15,
      textAlign: "center",
      color: theme.textTertiary,
    },
  });

function isDarkColor(theme: typeof Colors.light) {
  return theme.background.toLowerCase() === "#101c19";
}
