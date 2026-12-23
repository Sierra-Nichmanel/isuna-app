import { useFocusEffect } from "expo-router";
import { useTourTarget } from "guideway";
import {
  AlertCircle,
  Archive,
  CalendarDays,
  CarFront,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Coffee,
  CreditCard,
  Ellipsis,
  GraduationCap,
  HandHeart,
  HeartPulse,
  House,
  Pencil,
  PiggyBank,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Tag,
  TrendingUp,
  Users,
  Utensils,
  Wallet,
  X,
  Zap,
} from "lucide-react-native";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Colors } from "@/constants/Colors";
import { Radius } from "@/constants/spacing";
import { Typography } from "@/constants/typography";
import { useAppSettings } from "@/contexts/SettingsContext";
import { useAppTheme } from "@/contexts/ThemeContext";
import {
  getMonthlyBudgetPlan,
  saveMonthlyBudgetPlan,
} from "@/services/budgetStorage";
import {
  addCategory,
  archiveCategory,
  getCategories,
  restoreCategory,
  updateCategory,
} from "@/services/categoryStorage";
import { getTransactions } from "@/services/transactionStorage";
import { useTourSectionReady } from "@/tour/TourFlow";
import { BudgetCategory } from "@/types/category";
import { Transaction } from "@/types/transaction";

const categoryIcons: Record<string, React.ComponentType<any>> = {
  utensils: Utensils,
  "car-front": CarFront,
  house: House,
  "heart-pulse": HeartPulse,
  "shopping-bag": ShoppingBag,
  "graduation-cap": GraduationCap,
  coffee: Coffee,
  "piggy-bank": PiggyBank,
  zap: Zap,
  sparkles: Sparkles,
  clapperboard: Clapperboard,
  users: Users,
  "credit-card": CreditCard,
  "hand-heart": HandHeart,
  ellipsis: Ellipsis,
};

const getCategoryIcon = (iconName: string) => categoryIcons[iconName] ?? Tag;

const availableCategoryIcons = [
  "tag",
  "house",
  "utensils",
  "car-front",
  "zap",
  "heart-pulse",
  "sparkles",
  "graduation-cap",
  "clapperboard",
  "shopping-bag",
  "users",
  "credit-card",
  "piggy-bank",
  "hand-heart",
  "coffee",
  "ellipsis",
];

const availableCategoryColors = [
  "#159B76",
  "#7296D1",
  "#E7A94B",
  "#D19B55",
  "#DB8585",
  "#B58CCB",
  "#5CABB7",
  "#C18C60",
  "#6D9C78",
  "#8C9991",
];

export default function BudgetsScreen() {
  const { theme, isDark } = useAppTheme();
  const { formatMoney, currencySymbol } = useAppSettings();

  const styles = useMemo(() => createStyles(theme), [theme]);

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [savedCategories, setSavedCategories] = useState<BudgetCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [hasMonthlyBudget, setHasMonthlyBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState("");
  const [allocations, setAllocations] = useState<Record<string, number>>({});

  const [modalVisible, setModalVisible] = useState(false);
  const [allocationModalVisible, setAllocationModalVisible] = useState(false);
  const [editingAllocationCategory, setEditingAllocationCategory] =
    useState<BudgetCategory | null>(null);
  const [allocationInput, setAllocationInput] = useState("");

  const [categoryManagerVisible, setCategoryManagerVisible] = useState(false);
  const [categoryFormVisible, setCategoryFormVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<BudgetCategory | null>(
    null,
  );
  const [categoryName, setCategoryName] = useState("");
  const [categoryIcon, setCategoryIcon] = useState("tag");
  const [categoryColor, setCategoryColor] = useState("#159B76");
  const [showArchived, setShowArchived] = useState(false);

  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const monthSelectorTourTarget = useTourTarget("budgets-month-selector", {
    scrollRef: scrollRef as any,
    index: 0,
  });
  const overviewTourTarget = useTourTarget("budgets-overview", {
    scrollRef: scrollRef as any,
    index: 1,
  });
  const performanceTourTarget = useTourTarget("budgets-performance", {
    scrollRef: scrollRef as any,
    index: 2,
  });
  const categoriesTourTarget = useTourTarget("budgets-categories", {
    scrollRef: scrollRef as any,
    index: 3,
  });
  const allocationTourTarget = useTourTarget("budgets-allocation", {
    scrollRef: scrollRef as any,
    index: 4,
  });

  useTourSectionReady("budgets", !categoriesLoading);

  const monthKey = `${selectedDate.getFullYear()}-${String(
    selectedDate.getMonth() + 1,
  ).padStart(2, "0")}`;

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadBudgetData = async () => {
        try {
          const [savedTransactions, savedCategoryList, savedBudgetPlan] =
            await Promise.all([
              getTransactions(),
              getCategories(),
              getMonthlyBudgetPlan(monthKey),
            ]);

          if (!active) return;

          setTransactions(savedTransactions);
          setSavedCategories(savedCategoryList);
          setHasMonthlyBudget(savedBudgetPlan !== null);
          setMonthlyBudget(savedBudgetPlan?.totalBudget ?? 0);
          setAllocations(savedBudgetPlan?.allocations ?? {});
          setBudgetInput(
            savedBudgetPlan ? String(savedBudgetPlan.totalBudget) : "",
          );
        } catch (error) {
          console.error("Unable to load budget data:", error);

          if (active) {
            Alert.alert(
              "Unable to load budgets",
              "Please reopen the screen and try again.",
            );
          }
        } finally {
          if (active) setCategoriesLoading(false);
        }
      };

      loadBudgetData();

      return () => {
        active = false;
      };
    }, [monthKey]),
  );

  const monthlyTransactions = transactions.filter((transaction) => {
    const date = new Date(transaction.date);

    return (
      !Number.isNaN(date.getTime()) &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  });

  const categories = savedCategories
    .filter((category) => category.isActive)
    .map((category) => {
      const spent = monthlyTransactions
        .filter(
          (transaction) =>
            transaction.type === "expense" &&
            (transaction.categoryId === category.id ||
              (!transaction.categoryId &&
                transaction.category === category.name)),
        )
        .reduce((sum, transaction) => sum + transaction.amount, 0);

      return {
        ...category,
        allocated: allocations[category.id] ?? 0,
        spent,
      };
    });

  const totalAllocated = categories.reduce(
    (sum, category) => sum + category.allocated,
    0,
  );

  const totalSpent = monthlyTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const remaining = monthlyBudget - totalSpent;

  const percentage =
    monthlyBudget > 0 ? Math.round((totalSpent / monthlyBudget) * 100) : 0;

  const monthLabel = selectedDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const progressColor =
    percentage > 100
      ? theme.danger
      : percentage >= 85
        ? theme.warning
        : theme.primary;

  const performanceMessage =
    percentage > 100
      ? "You've exceeded your monthly spending limit."
      : percentage >= 85
        ? "You're getting close to your spending limit."
        : "Your spending is within your planned budget.";

  const changeMonth = (direction: number) => {
    setSelectedDate((current) => {
      const next = new Date(
        current.getFullYear(),
        current.getMonth() + direction,
        1,
      );

      const today = new Date();
      const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);

      return next > currentMonth ? current : next;
    });
  };

  const openBudgetModal = () => {
    setBudgetInput(hasMonthlyBudget ? String(monthlyBudget) : "");
    setModalVisible(true);
  };

  const saveBudget = async () => {
    const amount = Number(budgetInput.replace(/,/g, ""));

    if (!Number.isFinite(amount) || amount <= 0) {
      Alert.alert(
        "Invalid budget",
        "Please enter a monthly budget greater than zero.",
      );
      return;
    }

    if (totalAllocated > amount) {
      Alert.alert(
        "Budget is too low",
        `Your category allocations currently total ${formatMoney(totalAllocated)}. Increase your monthly budget or reduce your category allocations first.`,
      );
      return;
    }

    try {
      await saveMonthlyBudgetPlan({
        month: monthKey,
        totalBudget: amount,
        allocations,
        updatedAt: new Date().toISOString(),
      });

      setMonthlyBudget(amount);
      setHasMonthlyBudget(true);
      setModalVisible(false);
    } catch (error) {
      console.error("Unable to save monthly budget:", error);
      Alert.alert(
        "Unable to save budget",
        "Something went wrong while saving your monthly budget. Please try again.",
      );
    }
  };

  const openAllocationModal = (category: BudgetCategory) => {
    setEditingAllocationCategory(category);
    setAllocationInput(String(allocations[category.id] ?? 0));
    setAllocationModalVisible(true);
  };

  const saveAllocation = async () => {
    if (!hasMonthlyBudget) {
      Alert.alert(
        "Set your monthly budget first",
        "You need to configure your monthly budget before allocating money to categories.",
      );
      return;
    }

    if (!editingAllocationCategory) return;

    const amount = Number(allocationInput.replace(/,/g, ""));

    if (!Number.isFinite(amount) || amount < 0) {
      Alert.alert(
        "Invalid allocation",
        "Enter a valid amount of zero or more.",
      );
      return;
    }

    const otherAllocations = savedCategories
      .filter(
        (category) =>
          category.isActive && category.id !== editingAllocationCategory.id,
      )
      .reduce((sum, category) => sum + (allocations[category.id] ?? 0), 0);

    if (otherAllocations + amount > monthlyBudget) {
      Alert.alert(
        "Allocation exceeds budget",
        `You have ${formatMoney(Math.max(0, monthlyBudget - otherAllocations))} available for this category.`,
      );
      return;
    }

    const updatedAllocations = {
      ...allocations,
      [editingAllocationCategory.id]: amount,
    };

    try {
      await saveMonthlyBudgetPlan({
        month: monthKey,
        totalBudget: monthlyBudget,
        allocations: updatedAllocations,
        updatedAt: new Date().toISOString(),
      });

      setAllocations(updatedAllocations);
      setAllocationModalVisible(false);
      setEditingAllocationCategory(null);
    } catch (error) {
      console.error("Unable to save category allocation:", error);
      Alert.alert("Unable to save allocation", "Please try again.");
    }
  };

  const refreshCategories = async () => {
    const updatedCategories = await getCategories();
    setSavedCategories(updatedCategories);
  };

  const openAddCategory = () => {
    setEditingCategory(null);
    setCategoryName("");
    setCategoryIcon("tag");
    setCategoryColor("#159B76");
    setCategoryFormVisible(true);
  };

  const openEditCategory = (category: BudgetCategory) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setCategoryIcon(category.icon);
    setCategoryColor(category.color);
    setCategoryFormVisible(true);
  };

  const handleSaveCategory = async () => {
    const cleanName = categoryName.trim();

    if (!cleanName) {
      Alert.alert("Category name required", "Enter a name for this category.");
      return;
    }

    const duplicate = savedCategories.some(
      (category) =>
        category.id !== editingCategory?.id &&
        category.name.toLowerCase() === cleanName.toLowerCase(),
    );

    if (duplicate) {
      Alert.alert(
        "Category already exists",
        "Choose a different name. Archived categories also count.",
      );
      return;
    }

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, {
          name: cleanName,
          icon: categoryIcon,
          color: categoryColor,
        });
      } else {
        await addCategory(cleanName, categoryIcon, categoryColor);
      }

      await refreshCategories();
      setCategoryFormVisible(false);

      Alert.alert(
        "Category saved",
        `${cleanName} has been ${editingCategory ? "updated" : "added"}.`,
      );
    } catch (error) {
      console.error("Unable to save category:", error);
      Alert.alert(
        "Unable to save category",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const handleArchiveCategory = (category: BudgetCategory) => {
    Alert.alert(
      "Archive category?",
      `${category.name} will no longer appear in your active budget categories. Existing transactions will be preserved.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Archive",
          style: "destructive",
          onPress: async () => {
            try {
              await archiveCategory(category.id);
              await refreshCategories();
            } catch {
              Alert.alert("Unable to archive category", "Please try again.");
            }
          },
        },
      ],
    );
  };

  const handleRestoreCategory = async (category: BudgetCategory) => {
    try {
      await restoreCategory(category.id);
      await refreshCategories();
    } catch {
      Alert.alert("Unable to restore category", "Please try again.");
    }
  };

  const activeManagedCategories = savedCategories.filter(
    (category) => category.isActive,
  );

  const archivedManagedCategories = savedCategories.filter(
    (category) => !category.isActive,
  );

  const displayedManagedCategories = showArchived
    ? archivedManagedCategories
    : activeManagedCategories;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.brand}>FOCUS</Text>
            <Text style={styles.title}>Budgets</Text>
            <Text style={styles.subtitle}>Give every naira a purpose.</Text>
          </View>

          <Pressable
            style={styles.calendarButton}
            onPress={() => setSelectedDate(new Date())}
            accessibilityLabel="Return to current month"
          >
            <CalendarDays size={20} color={theme.text} />
          </Pressable>
        </View>

        {/* MONTH SELECTOR */}
        <View
          ref={monthSelectorTourTarget as any}
          collapsable={false}
          style={styles.monthSelector}
        >
          <Pressable
            onPress={() => changeMonth(-1)}
            style={styles.monthArrow}
            accessibilityLabel="Previous month"
          >
            <ChevronLeft size={20} color={theme.text} />
          </Pressable>

          <View style={styles.monthCenter}>
            <Text style={styles.monthText}>{monthLabel}</Text>
            <Text style={styles.monthCaption}>MONTHLY PLAN</Text>
          </View>

          <Pressable
            onPress={() => changeMonth(1)}
            style={[
              styles.monthArrow,
              selectedDate.getMonth() === new Date().getMonth() &&
                selectedDate.getFullYear() === new Date().getFullYear() &&
                styles.disabledArrow,
            ]}
            accessibilityLabel="Next month"
          >
            <ChevronRight size={20} color={theme.text} />
          </Pressable>
        </View>

        {/* MONTHLY BUDGET */}
        {hasMonthlyBudget ? (
          <>
            <View
              ref={overviewTourTarget as any}
              collapsable={false}
              style={styles.overview}
            >
              <View style={styles.overviewTop}>
                <View style={styles.overviewLabel}>
                  <View style={styles.overviewIcon}>
                    <Wallet size={17} color="#D4F3E5" />
                  </View>
                  <Text style={styles.overviewEyebrow}>MONTHLY BUDGET</Text>
                </View>

                <Pressable
                  onPress={openBudgetModal}
                  style={styles.overviewEdit}
                >
                  <Pencil size={13} color="#FFFFFF" />
                  <Text style={styles.overviewEditText}>Edit</Text>
                </Pressable>
              </View>

              <Text style={styles.overviewAmount}>
                {formatMoney(monthlyBudget)}
              </Text>

              <View style={styles.overviewDivider} />

              <View style={styles.overviewStats}>
                <View style={styles.overviewStat}>
                  <Text style={styles.overviewStatLabel}>Spent so far</Text>
                  <Text style={styles.overviewStatValue}>
                    {formatMoney(totalSpent)}
                  </Text>
                </View>

                <View style={styles.overviewStat}>
                  <Text style={styles.overviewStatLabel}>
                    {remaining >= 0 ? "Available" : "Over budget"}
                  </Text>
                  <Text style={styles.overviewStatValue}>
                    {formatMoney(Math.abs(remaining))}
                  </Text>
                </View>
              </View>
            </View>

            {/* SPENDING PROGRESS */}
            <View
              ref={performanceTourTarget as any}
              collapsable={false}
              style={styles.performanceCard}
            >
              <View style={styles.performanceHeader}>
                <View>
                  <Text style={styles.sectionEyebrow}>YOUR SPENDING</Text>
                  <Text style={styles.sectionTitle}>Budget performance</Text>
                </View>

                <View
                  style={[
                    styles.statusPill,
                    {
                      backgroundColor:
                        percentage > 100
                          ? `${theme.danger}18`
                          : percentage >= 85
                            ? `${theme.warning}20`
                            : theme.primaryLight,
                    },
                  ]}
                >
                  {percentage > 100 ? (
                    <AlertCircle size={13} color={theme.danger} />
                  ) : percentage >= 85 ? (
                    <AlertCircle size={13} color={theme.warning} />
                  ) : (
                    <CheckCircle2 size={13} color={theme.primary} />
                  )}
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color:
                          percentage > 100
                            ? theme.danger
                            : percentage >= 85
                              ? theme.warning
                              : theme.primary,
                      },
                    ]}
                  >
                    {percentage > 100
                      ? "Over budget"
                      : percentage >= 85
                        ? "Near limit"
                        : "On track"}
                  </Text>
                </View>
              </View>

              <View style={styles.progressNumbers}>
                <Text style={styles.progressPercentage}>{percentage}%</Text>
                <Text style={styles.progressOf}>
                  of your monthly budget used
                </Text>
              </View>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(percentage, 100)}%`,
                      backgroundColor: progressColor,
                    },
                  ]}
                />
              </View>

              <View style={styles.performanceFooter}>
                <Text style={styles.performanceMessage}>
                  {performanceMessage}
                </Text>
                <Text style={styles.performanceTotal}>
                  {formatMoney(totalSpent)}
                </Text>
              </View>
            </View>
          </>
        ) : (
          <View
            ref={overviewTourTarget as any}
            collapsable={false}
            style={styles.setupCard}
          >
            <View style={styles.setupIcon}>
              <Wallet size={24} color={theme.primary} />
            </View>

            <Text style={styles.setupTitle}>Give your money a plan.</Text>

            <Text style={styles.setupDescription}>
              You haven't created a budget for {monthLabel}. Set a spending
              limit and distribute it across your categories to start planning
              with intention.
            </Text>

            <Pressable style={styles.primaryButton} onPress={openBudgetModal}>
              <Plus size={18} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>
                Set my monthly budget
              </Text>
            </Pressable>
          </View>
        )}

        {!hasMonthlyBudget && (
          <View
            ref={performanceTourTarget as any}
            collapsable={false}
            style={styles.performanceCard}
          >
            <Text style={styles.sectionEyebrow}>SPENDING PROGRESS</Text>
            <Text style={styles.sectionTitle}>Budget performance</Text>
            <Text style={[styles.performanceMessage, { marginTop: 10 }]}>
              Set a monthly budget to track your spending performance here.
            </Text>
          </View>
        )}

        {/* CATEGORY ALLOCATIONS */}
        <View style={styles.categoriesSection}>
          <View
            ref={categoriesTourTarget as any}
            collapsable={false}
            style={styles.sectionHeader}
          >
            <View>
              <Text style={styles.sectionEyebrow}>PLAN YOUR SPENDING</Text>
              <Text style={styles.sectionTitle}>Budget categories</Text>
            </View>

            <Pressable
              style={styles.manageButton}
              onPress={() => setCategoryManagerVisible(true)}
            >
              <Pencil size={13} color={theme.primary} />
              <Text style={styles.manageButtonText}>Manage</Text>
            </Pressable>
          </View>

          {categoriesLoading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator color={theme.primary} />
              <Text style={styles.loadingText}>Loading your categories...</Text>
            </View>
          ) : categories.length === 0 ? (
            <View style={styles.emptyState}>
              <Tag size={26} color={theme.textSecondary} />
              <Text style={styles.emptyTitle}>No active categories</Text>
              <Text style={styles.emptyDescription}>
                Add or restore categories to start planning your budget.
              </Text>
            </View>
          ) : (
            <View style={styles.categoryList}>
              {categories.map((category, index) => {
                const Icon = getCategoryIcon(category.icon);

                const categoryPercentage =
                  category.allocated > 0
                    ? Math.round((category.spent / category.allocated) * 100)
                    : 0;

                const categoryRemaining = category.allocated - category.spent;

                const exceeded =
                  category.allocated > 0 && categoryRemaining < 0;

                const categoryProgressColor = exceeded
                  ? theme.danger
                  : categoryPercentage >= 85
                    ? theme.warning
                    : category.color;

                return (
                  <Pressable
                    key={category.id}
                    style={[
                      styles.categoryItem,
                      index === categories.length - 1 && styles.lastCategory,
                    ]}
                    onPress={() =>
                      hasMonthlyBudget && openAllocationModal(category)
                    }
                    disabled={!hasMonthlyBudget}
                  >
                    <View style={styles.categoryTop}>
                      <View style={styles.categoryLeft}>
                        <View
                          style={[
                            styles.categoryIcon,
                            {
                              backgroundColor: `${category.color}18`,
                            },
                          ]}
                        >
                          <Icon size={19} color={category.color} />
                        </View>

                        <View style={styles.categoryDetails}>
                          <Text style={styles.categoryName}>
                            {category.name}
                          </Text>
                          <Text style={styles.categorySpent}>
                            {formatMoney(category.spent)} spent
                          </Text>
                        </View>
                      </View>

                      <View style={styles.categoryRight}>
                        <Text style={styles.categoryAllocated}>
                          {hasMonthlyBudget
                            ? formatMoney(category.allocated)
                            : "—"}
                        </Text>

                        <Text
                          style={[
                            styles.categoryRemaining,
                            exceeded && { color: theme.danger },
                          ]}
                        >
                          {!hasMonthlyBudget
                            ? "Set a budget first"
                            : category.allocated === 0
                              ? "Set allocation"
                              : exceeded
                                ? `${formatMoney(Math.abs(categoryRemaining))} over`
                                : `${formatMoney(categoryRemaining)} left`}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.categoryProgressTrack}>
                      <View
                        style={[
                          styles.categoryProgressFill,
                          {
                            width: `${Math.min(categoryPercentage, 100)}%`,
                            backgroundColor: categoryProgressColor,
                          },
                        ]}
                      />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* ALLOCATION SUMMARY */}
        <View
          ref={allocationTourTarget as any}
          collapsable={false}
          style={styles.allocationSummary}
        >
          <View style={styles.summaryIcon}>
            <TrendingUp size={19} color={theme.primary} />
          </View>

          <View style={styles.summaryContent}>
            <Text style={styles.summaryTitle}>Allocation overview</Text>
            <Text style={styles.summaryDescription}>
              {hasMonthlyBudget
                ? totalAllocated > monthlyBudget
                  ? `${formatMoney(totalAllocated - monthlyBudget)} more allocated than your monthly budget.`
                  : `${formatMoney(monthlyBudget - totalAllocated)} is yet to be allocated.`
                : "Set a monthly budget to see how your category allocations are distributed."}
            </Text>
          </View>

          {hasMonthlyBudget && (
            <Text style={styles.summaryPercentage}>
              {monthlyBudget > 0
                ? `${Math.round((totalAllocated / monthlyBudget) * 100)}%`
                : "0%"}
            </Text>
          )}
        </View>

        {hasMonthlyBudget && (
          <Pressable style={styles.secondaryAction} onPress={openBudgetModal}>
            <Pencil size={16} color={theme.primary} />
            <Text style={styles.secondaryActionText}>
              Adjust monthly budget
            </Text>
          </Pressable>
        )}

        <Text style={styles.footer}>
          Plan intentionally. Spend confidently.
        </Text>
      </ScrollView>

      {/* CATEGORY ALLOCATION MODAL */}
      <Modal
        visible={allocationModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAllocationModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalEyebrow}>MONTHLY CATEGORY PLAN</Text>
                <Text style={styles.modalTitle}>Set allocation</Text>
              </View>

              <Pressable
                onPress={() => setAllocationModalVisible(false)}
                style={styles.closeButton}
              >
                <X size={20} color={theme.text} />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>
              {editingAllocationCategory?.name ?? "Category"}
            </Text>

            <View style={styles.amountInputContainer}>
              <Text style={styles.currencySymbol}>{currencySymbol}</Text>
              <TextInput
                value={allocationInput}
                onChangeText={setAllocationInput}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={theme.textTertiary}
                style={styles.amountInput}
              />
            </View>

            <Text style={styles.modalHint}>
              {formatMoney(
                Math.max(
                  0,
                  monthlyBudget -
                    (totalAllocated -
                      (editingAllocationCategory
                        ? (allocations[editingAllocationCategory.id] ?? 0)
                        : 0)),
                ),
              )}{" "}
              is available for this category within your monthly budget.
            </Text>

            <Pressable style={styles.saveButton} onPress={saveAllocation}>
              <Text style={styles.saveButtonText}>Save allocation</Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={() => setAllocationModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* CATEGORY MANAGEMENT MODAL */}
      <Modal
        visible={categoryManagerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (categoryFormVisible) {
            setCategoryFormVisible(false);
          } else {
            setCategoryManagerVisible(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.categoryManagerContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalEyebrow}>PERSONALISE YOUR BUDGET</Text>
                <Text style={styles.modalTitle}>
                  {categoryFormVisible
                    ? editingCategory
                      ? "Edit category"
                      : "New category"
                    : "Manage categories"}
                </Text>
              </View>

              <Pressable
                onPress={() => {
                  if (categoryFormVisible) {
                    setCategoryFormVisible(false);
                  } else {
                    setCategoryManagerVisible(false);
                  }
                }}
                style={styles.closeButton}
              >
                <X size={20} color={theme.text} />
              </Pressable>
            </View>

            {categoryFormVisible ? (
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                <Text style={styles.inputLabel}>Category name</Text>

                <TextInput
                  value={categoryName}
                  onChangeText={setCategoryName}
                  placeholder="e.g. Pet care"
                  placeholderTextColor={theme.textTertiary}
                  style={styles.categoryNameInput}
                  maxLength={35}
                />

                <Text style={styles.inputLabel}>Choose an icon</Text>

                <View style={styles.categoryIconPicker}>
                  {availableCategoryIcons.map((iconName) => {
                    const Icon = getCategoryIcon(iconName);
                    const selected = categoryIcon === iconName;

                    return (
                      <Pressable
                        key={iconName}
                        onPress={() => setCategoryIcon(iconName)}
                        style={[
                          styles.categoryIconOption,
                          selected && styles.selectedCategoryIconOption,
                        ]}
                      >
                        <Icon
                          size={20}
                          color={selected ? theme.primary : theme.textSecondary}
                        />
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={styles.inputLabel}>Choose a colour</Text>

                <View style={styles.categoryColorPicker}>
                  {availableCategoryColors.map((color) => {
                    const selected = categoryColor === color;

                    return (
                      <Pressable
                        key={color}
                        onPress={() => setCategoryColor(color)}
                        style={[
                          styles.categoryColorOption,
                          {
                            backgroundColor: color,
                            borderWidth: selected ? 3 : 0,
                            borderColor: theme.text,
                          },
                        ]}
                      >
                        {selected && <CheckCircle2 size={15} color="#FFFFFF" />}
                      </Pressable>
                    );
                  })}
                </View>

                <Pressable
                  style={styles.saveButton}
                  onPress={handleSaveCategory}
                >
                  <Text style={styles.saveButtonText}>
                    {editingCategory ? "Save changes" : "Create category"}
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.cancelButton}
                  onPress={() => setCategoryFormVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
              </ScrollView>
            ) : (
              <>
                <Pressable
                  style={styles.addCategoryButton}
                  onPress={openAddCategory}
                >
                  <Plus size={17} color="#FFFFFF" />
                  <Text style={styles.addCategoryButtonText}>
                    Add new category
                  </Text>
                </Pressable>

                <View style={styles.categoryManagerTabs}>
                  <Pressable
                    onPress={() => setShowArchived(false)}
                    style={[
                      styles.categoryManagerTab,
                      !showArchived && styles.activeCategoryManagerTab,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryManagerTabText,
                        !showArchived && styles.activeCategoryManagerTabText,
                      ]}
                    >
                      Active ({activeManagedCategories.length})
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setShowArchived(true)}
                    style={[
                      styles.categoryManagerTab,
                      showArchived && styles.activeCategoryManagerTab,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryManagerTabText,
                        showArchived && styles.activeCategoryManagerTabText,
                      ]}
                    >
                      Archived ({archivedManagedCategories.length})
                    </Text>
                  </Pressable>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.managedCategoryList}
                >
                  {displayedManagedCategories.length === 0 ? (
                    <View style={styles.emptyCategoryState}>
                      <Tag size={25} color={theme.textSecondary} />
                      <Text style={styles.emptyCategoryTitle}>
                        {showArchived
                          ? "No archived categories"
                          : "No active categories"}
                      </Text>
                      <Text style={styles.emptyCategoryDescription}>
                        {showArchived
                          ? "Categories you archive will appear here."
                          : "Create a category to organise your spending."}
                      </Text>
                    </View>
                  ) : (
                    displayedManagedCategories.map((category) => {
                      const Icon = getCategoryIcon(category.icon);

                      return (
                        <View
                          key={category.id}
                          style={styles.managedCategoryRow}
                        >
                          <View
                            style={[
                              styles.managedCategoryIcon,
                              {
                                backgroundColor: `${category.color}20`,
                              },
                            ]}
                          >
                            <Icon size={18} color={category.color} />
                          </View>

                          <View style={styles.managedCategoryDetails}>
                            <Text style={styles.managedCategoryName}>
                              {category.name}
                            </Text>
                            <Text style={styles.managedCategoryType}>
                              {category.isDefault
                                ? "Default category"
                                : "Custom category"}
                            </Text>
                          </View>

                          {showArchived ? (
                            <Pressable
                              onPress={() => handleRestoreCategory(category)}
                              style={styles.categoryActionButton}
                              accessibilityLabel={`Restore ${category.name}`}
                            >
                              <RotateCcw size={17} color={theme.primary} />
                            </Pressable>
                          ) : (
                            <>
                              <Pressable
                                onPress={() => openEditCategory(category)}
                                style={styles.categoryActionButton}
                                accessibilityLabel={`Edit ${category.name}`}
                              >
                                <Pencil size={16} color={theme.textSecondary} />
                              </Pressable>

                              <Pressable
                                onPress={() => handleArchiveCategory(category)}
                                style={styles.categoryActionButton}
                                accessibilityLabel={`Archive ${category.name}`}
                              >
                                <Archive size={17} color={theme.danger} />
                              </Pressable>
                            </>
                          )}
                        </View>
                      );
                    })
                  )}
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* MONTHLY BUDGET MODAL */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalEyebrow}>MONTHLY PLANNING</Text>
                <Text style={styles.modalTitle}>
                  {hasMonthlyBudget
                    ? "Edit monthly budget"
                    : "Set monthly budget"}
                </Text>
              </View>

              <Pressable
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                <X size={20} color={theme.text} />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>Total monthly budget</Text>

            <View style={styles.amountInputContainer}>
              <Text style={styles.currencySymbol}>{currencySymbol}</Text>
              <TextInput
                value={budgetInput}
                onChangeText={setBudgetInput}
                keyboardType="numeric"
                placeholder="Enter your monthly budget"
                placeholderTextColor={theme.textTertiary}
                style={styles.amountInput}
              />
            </View>

            <Text style={styles.modalHint}>
              Your monthly spending limit across all categories.
            </Text>

            <Pressable style={styles.saveButton} onPress={saveBudget}>
              <Text style={styles.saveButtonText}>
                {hasMonthlyBudget ? "Save changes" : "Set monthly budget"}
              </Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof Colors.light) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.background,
    },

    content: {
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 40,
    },

    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 25,
    },

    headerText: {
      flex: 1,
    },

    brand: {
      fontFamily: Typography.extraBold,
      fontSize: 13,
      letterSpacing: 2.4,
      color: theme.primary,
      marginBottom: 7,
    },

    title: {
      fontFamily: Typography.bold,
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

    calendarButton: {
      width: 44,
      height: 44,
      borderRadius: Radius.full,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },

    monthSelector: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 20,
    },

    monthArrow: {
      width: 38,
      height: 38,
      borderRadius: Radius.full,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: "center",
      justifyContent: "center",
    },

    disabledArrow: {
      opacity: 0.45,
    },

    monthCenter: {
      alignItems: "center",
    },

    monthText: {
      fontFamily: Typography.bold,
      fontSize: 15,
      color: theme.text,
    },

    monthCaption: {
      fontFamily: Typography.semibold,
      fontSize: 8,
      letterSpacing: 1.6,
      color: theme.textTertiary,
      marginTop: 4,
    },

    overview: {
      backgroundColor: isDarkColor(theme.primaryDark) ? "#193D30" : "#126B50",
      borderRadius: 22,
      padding: 21,
      marginBottom: 25,
    },

    overviewTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    overviewLabel: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
    },

    overviewIcon: {
      width: 30,
      height: 30,
      borderRadius: 10,
      backgroundColor: "#FFFFFF20",
      alignItems: "center",
      justifyContent: "center",
    },

    overviewEyebrow: {
      fontFamily: Typography.bold,
      fontSize: 9,
      letterSpacing: 1.3,
      color: "#C8E9DA",
    },

    overviewEdit: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: Radius.full,
      backgroundColor: "#FFFFFF20",
    },

    overviewEditText: {
      fontFamily: Typography.semibold,
      fontSize: 10,
      color: "#FFFFFF",
    },

    overviewAmount: {
      fontFamily: Typography.extraBold,
      fontSize: 32,
      letterSpacing: -1,
      color: "#FFFFFF",
      marginTop: 20,
      marginBottom: 22,
    },

    overviewDivider: {
      height: 1,
      backgroundColor: "#FFFFFF30",
      marginBottom: 16,
    },

    overviewStats: {
      flexDirection: "row",
      gap: 25,
    },

    overviewStat: {
      flex: 1,
    },

    overviewStatLabel: {
      fontFamily: Typography.medium,
      fontSize: 10,
      color: "#C8E9DA",
      marginBottom: 7,
    },

    overviewStatValue: {
      fontFamily: Typography.bold,
      fontSize: 15,
      color: "#FFFFFF",
    },

    performanceCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 19,
      padding: 18,
      marginBottom: 30,
    },

    performanceHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },

    sectionEyebrow: {
      fontFamily: Typography.bold,
      fontSize: 9,
      letterSpacing: 1.35,
      color: theme.textSecondary,
      marginBottom: 6,
    },

    sectionTitle: {
      fontFamily: Typography.bold,
      fontSize: 18,
      letterSpacing: -0.5,
      color: theme.text,
    },

    statusPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 9,
      paddingVertical: 7,
      borderRadius: Radius.full,
    },

    statusText: {
      fontFamily: Typography.bold,
      fontSize: 9,
    },

    progressNumbers: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 7,
      marginTop: 22,
      marginBottom: 12,
    },

    progressPercentage: {
      fontFamily: Typography.extraBold,
      fontSize: 27,
      letterSpacing: -0.8,
      color: theme.text,
    },

    progressOf: {
      fontFamily: Typography.regular,
      fontSize: 10,
      color: theme.textSecondary,
    },

    progressTrack: {
      height: 9,
      borderRadius: Radius.full,
      backgroundColor: theme.primaryLight,
      overflow: "hidden",
    },

    progressFill: {
      height: "100%",
      borderRadius: Radius.full,
    },

    performanceFooter: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 10,
      marginTop: 12,
    },

    performanceMessage: {
      flex: 1,
      fontFamily: Typography.medium,
      fontSize: 10,
      lineHeight: 15,
      color: theme.textSecondary,
    },

    performanceTotal: {
      fontFamily: Typography.bold,
      fontSize: 10,
      color: theme.text,
    },

    setupCard: {
      backgroundColor: theme.surface,
      borderRadius: 21,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 22,
      marginBottom: 30,
    },

    setupIcon: {
      width: 49,
      height: 49,
      borderRadius: 15,
      backgroundColor: theme.primaryLight,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 18,
    },

    setupTitle: {
      fontFamily: Typography.bold,
      fontSize: 20,
      letterSpacing: -0.5,
      color: theme.text,
      marginBottom: 9,
    },

    setupDescription: {
      fontFamily: Typography.regular,
      fontSize: 11,
      lineHeight: 19,
      color: theme.textSecondary,
      marginBottom: 21,
    },

    primaryButton: {
      minHeight: 51,
      backgroundColor: theme.primary,
      borderRadius: 14,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },

    primaryButtonText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: "#FFFFFF",
    },

    categoriesSection: {
      marginBottom: 22,
    },

    sectionHeader: {
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
      marginBottom: 14,
    },

    manageButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: Radius.full,
      backgroundColor: theme.primaryLight,
    },

    manageButtonText: {
      fontFamily: Typography.semibold,
      fontSize: 10,
      color: theme.primary,
    },

    categoryList: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 19,
      paddingHorizontal: 16,
    },

    categoryItem: {
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },

    lastCategory: {
      borderBottomWidth: 0,
    },

    categoryTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
    },

    categoryLeft: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      minWidth: 0,
      marginRight: 8,
    },

    categoryIcon: {
      width: 40,
      height: 40,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 11,
    },

    categoryDetails: {
      flex: 1,
    },

    categoryName: {
      fontFamily: Typography.semibold,
      fontSize: 12,
      color: theme.text,
    },

    categorySpent: {
      fontFamily: Typography.regular,
      fontSize: 10,
      color: theme.textSecondary,
      marginTop: 5,
    },

    categoryRight: {
      alignItems: "flex-end",
    },

    categoryAllocated: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: theme.text,
    },

    categoryRemaining: {
      fontFamily: Typography.medium,
      fontSize: 9,
      color: theme.textSecondary,
      marginTop: 5,
    },

    categoryProgressTrack: {
      height: 5,
      borderRadius: Radius.full,
      backgroundColor: theme.primaryLight,
      overflow: "hidden",
    },

    categoryProgressFill: {
      height: "100%",
      borderRadius: Radius.full,
    },

    allocationSummary: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 17,
      padding: 15,
      marginBottom: 18,
    },

    summaryIcon: {
      width: 40,
      height: 40,
      borderRadius: 13,
      backgroundColor: theme.primaryLight,
      justifyContent: "center",
      alignItems: "center",
    },

    summaryContent: {
      flex: 1,
    },

    summaryTitle: {
      fontFamily: Typography.bold,
      fontSize: 11,
      color: theme.text,
    },

    summaryDescription: {
      fontFamily: Typography.regular,
      fontSize: 10,
      lineHeight: 15,
      color: theme.textSecondary,
      marginTop: 4,
    },

    summaryPercentage: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: theme.primary,
    },

    secondaryAction: {
      height: 48,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surface,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },

    secondaryActionText: {
      fontFamily: Typography.semibold,
      fontSize: 11,
      color: theme.primary,
    },

    loadingState: {
      paddingVertical: 35,
      alignItems: "center",
    },

    loadingText: {
      color: theme.textSecondary,
      fontFamily: Typography.regular,
      fontSize: 11,
      marginTop: 10,
    },

    emptyState: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 18,
      paddingVertical: 30,
      paddingHorizontal: 20,
      alignItems: "center",
    },

    emptyTitle: {
      fontFamily: Typography.semibold,
      fontSize: 13,
      color: theme.text,
      marginTop: 10,
    },

    emptyDescription: {
      fontFamily: Typography.regular,
      fontSize: 11,
      lineHeight: 17,
      color: theme.textSecondary,
      marginTop: 6,
      textAlign: "center",
    },

    footer: {
      fontFamily: Typography.regular,
      fontSize: 10,
      color: theme.textTertiary,
      textAlign: "center",
      marginTop: 22,
    },

    modalOverlay: {
      flex: 1,
      backgroundColor: "#00000075",
      justifyContent: "flex-end",
    },

    modalContent: {
      backgroundColor: theme.background,
      paddingHorizontal: 23,
      paddingTop: 26,
      paddingBottom: 32,
      borderTopLeftRadius: 25,
      borderTopRightRadius: 25,
    },

    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 25,
    },

    modalEyebrow: {
      fontFamily: Typography.bold,
      fontSize: 9,
      letterSpacing: 1.4,
      color: theme.primary,
      marginBottom: 6,
    },

    modalTitle: {
      fontFamily: Typography.bold,
      fontSize: 21,
      color: theme.text,
    },

    closeButton: {
      width: 38,
      height: 38,
      borderRadius: Radius.full,
      backgroundColor: theme.surface,
      justifyContent: "center",
      alignItems: "center",
    },

    inputLabel: {
      fontFamily: Typography.semibold,
      fontSize: 11,
      color: theme.text,
      marginBottom: 10,
    },

    amountInputContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 15,
      paddingHorizontal: 16,
      height: 62,
    },

    currencySymbol: {
      fontFamily: Typography.bold,
      fontSize: 22,
      color: theme.primary,
      marginRight: 10,
    },

    amountInput: {
      flex: 1,
      fontFamily: Typography.bold,
      fontSize: 22,
      color: theme.text,
    },

    modalHint: {
      fontFamily: Typography.regular,
      fontSize: 10,
      lineHeight: 16,
      color: theme.textSecondary,
      marginTop: 11,
      marginBottom: 23,
    },

    saveButton: {
      height: 52,
      backgroundColor: theme.primary,
      borderRadius: 14,
      justifyContent: "center",
      alignItems: "center",
    },

    saveButtonText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: "#FFFFFF",
    },

    cancelButton: {
      alignItems: "center",
      paddingVertical: 15,
    },

    cancelButtonText: {
      fontFamily: Typography.semibold,
      fontSize: 11,
      color: theme.textSecondary,
    },

    categoryManagerContent: {
      backgroundColor: theme.background,
      paddingHorizontal: 21,
      paddingTop: 24,
      paddingBottom: 25,
      height: "88%",
      borderTopLeftRadius: 25,
      borderTopRightRadius: 25,
    },

    addCategoryButton: {
      height: 48,
      borderRadius: 14,
      backgroundColor: theme.primary,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginBottom: 17,
    },

    addCategoryButtonText: {
      fontFamily: Typography.bold,
      fontSize: 11,
      color: "#FFFFFF",
    },

    categoryManagerTabs: {
      flexDirection: "row",
      backgroundColor: theme.surface,
      borderRadius: 12,
      padding: 4,
      marginBottom: 12,
    },

    categoryManagerTab: {
      flex: 1,
      paddingVertical: 10,
      alignItems: "center",
      borderRadius: 9,
    },

    activeCategoryManagerTab: {
      backgroundColor: theme.primaryLight,
    },

    categoryManagerTabText: {
      fontFamily: Typography.medium,
      fontSize: 10,
      color: theme.textSecondary,
    },

    activeCategoryManagerTabText: {
      color: theme.primary,
      fontFamily: Typography.bold,
    },

    managedCategoryList: {
      paddingBottom: 25,
    },

    managedCategoryRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },

    managedCategoryIcon: {
      width: 39,
      height: 39,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 11,
    },

    managedCategoryDetails: {
      flex: 1,
    },

    managedCategoryName: {
      fontFamily: Typography.semibold,
      fontSize: 11,
      color: theme.text,
    },

    managedCategoryType: {
      fontFamily: Typography.regular,
      fontSize: 9,
      color: theme.textSecondary,
      marginTop: 4,
    },

    categoryActionButton: {
      width: 35,
      height: 35,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 10,
      marginLeft: 3,
    },

    categoryNameInput: {
      height: 52,
      borderRadius: 13,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 15,
      fontFamily: Typography.medium,
      fontSize: 12,
      color: theme.text,
      marginBottom: 23,
    },

    categoryIconPicker: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
      marginBottom: 24,
    },

    categoryIconOption: {
      width: 43,
      height: 43,
      borderRadius: 12,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: "center",
      justifyContent: "center",
    },

    selectedCategoryIconOption: {
      borderColor: theme.primary,
      backgroundColor: theme.primaryLight,
      borderWidth: 2,
    },

    categoryColorPicker: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 14,
      marginBottom: 28,
    },

    categoryColorOption: {
      width: 31,
      height: 31,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
    },

    emptyCategoryState: {
      alignItems: "center",
      paddingVertical: 35,
    },

    emptyCategoryTitle: {
      fontFamily: Typography.semibold,
      fontSize: 12,
      color: theme.text,
      marginTop: 12,
    },

    emptyCategoryDescription: {
      fontFamily: Typography.regular,
      fontSize: 10,
      lineHeight: 16,
      color: theme.textSecondary,
      marginTop: 6,
      textAlign: "center",
    },
  });

function isDarkColor(background: string) {
  return background.toLowerCase() === "#101c19";
}
