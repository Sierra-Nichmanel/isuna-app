
import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
  Platform,
  Alert,
  KeyboardAvoidingView,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "expo-router";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDot,
  FileText,
  X,
} from "lucide-react-native";
import { Transaction, TransactionType } from "../../types/transaction";
import { saveTransaction } from "../../services/transactionStorage";
import { useAppTheme } from "@/contexts/ThemeContext";
import { Colors } from "@/constants/Colors";
import { getCategories } from "../../services/categoryStorage";
import { BudgetCategory } from "../../types/category";
import { useTourTarget } from "guideway";
import { useTourSectionReady } from "@/tour/TourFlow";

const incomeCategories = ["Salary", "Business", "Freelance", "Gifts", "Other"];

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function AddTransactionScreen() {
  const { theme } = useAppTheme();

  const styles = useMemo(() => createStyles(theme), [theme]);

  const scrollRef = useRef<any>(null);

  const typeTarget = useTourTarget("add-type", {
    scrollRef,
    index: 0,
  });

  const amountTarget = useTourTarget("add-amount", {
    scrollRef,
    index: 1,
  });

  const categoryTarget = useTourTarget("add-category", {
    scrollRef,
    index: 2,
  });

  const dateTarget = useTourTarget("add-date", {
    scrollRef,
    index: 3,
  });

  const noteTarget = useTourTarget("add-note", {
    scrollRef,
    index: 4,
  });

  const saveTarget = useTourTarget("add-save", {
    scrollRef,
    index: 5,
  });

  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [categoryId, setCategoryId] = useState<string | undefined>(undefined);

  const [expenseCategories, setExpenseCategories] = useState<BudgetCategory[]>(
    [],
  );
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [date, setDate] = useState(new Date());
  const [note, setNote] = useState("");

  const [categoryModal, setCategoryModal] = useState(false);
  const [dateModal, setDateModal] = useState(false);
  const [dateDraft, setDateDraft] = useState(new Date());
  const [saving, setSaving] = useState(false);

  useTourSectionReady("add", !categoriesLoading);

  // Load budget categories when the Add Transaction screen opens.
  useEffect(() => {
    let isActive = true;

    const loadCategories = async () => {
      console.log("[BUDGIT] Starting category loading...");

      try {
        setCategoriesLoading(true);

        const result = await getCategories();

        console.log("[BUDGIT] Categories returned:", result.length);

        if (isActive) {
          setExpenseCategories(result.filter((item) => item.isActive));
        }
      } catch (error) {
        console.error("[BUDGIT] Category loading failed:", error);

        if (isActive) {
          Alert.alert(
            "Unable to load categories",
            "Please try again when recording your transaction.",
          );
        }
      } finally {
        console.log("[BUDGIT] Category loading finished.");

        if (isActive) {
          setCategoriesLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      isActive = false;
    };
  }, []);

  const categories =
    type === "expense"
      ? expenseCategories.map((item) => ({
          name: item.name,
          id: item.id,
        }))
      : incomeCategories.map((item) => ({
          name: item,
          id: undefined,
        }));

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    setCategory("");
    setCategoryId(undefined);
  };

  const handleAmountChange = (value: string) => {
    const cleaned = value.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1");

    setAmount(cleaned);
  };

  const openDatePicker = () => {
    setDateDraft(date);
    setDateModal(true);
  };

  const handleAndroidDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    if (event.type === "set" && selectedDate) {
      setDate(selectedDate);
    }
  };

  const resetForm = () => {
    setType("expense");
    setAmount("");
    setCategory("");
    setCategoryId(undefined);
    setDate(new Date());
    setNote("");
  };

  const handleSave = async () => {
    const numericAmount = Number(amount);

    if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      Alert.alert(
        "Invalid amount",
        "Please enter an amount greater than zero.",
      );
      return;
    }

    if (!category) {
      Alert.alert("Category required", "Please select a transaction category.");
      return;
    }

    const transaction: Transaction = {
      id: `${Date.now()}`,
      type,
      amount: numericAmount,
      category,
      ...(type === "expense" && categoryId ? { categoryId } : {}),
      date: date.toISOString(),
      note: note.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      setSaving(true);
      await saveTransaction(transaction);

      Alert.alert(
        "Transaction saved",
        `${formatCurrency(numericAmount)} has been recorded as ${type}.`,
        [{ text: "Done", onPress: resetForm }],
      );
    } catch (error) {
      console.error("Transaction save failed:", error);
      Alert.alert(
        "Unable to save",
        "Something went wrong while saving your transaction. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>YOUR MONEY, YOUR RECORD</Text>
              <Text style={styles.title}>Add transaction</Text>
              <Text style={styles.subtitle}>
                Keep track of where your money goes.
              </Text>
            </View>
          </View>

          {/* Transaction type */}
          <View
            ref={typeTarget as any}
            collapsable={false}
            style={styles.typeSwitcher}
          >
            <Pressable
              style={[
                styles.typeOption,
                type === "expense" && styles.expenseActive,
              ]}
              onPress={() => handleTypeChange("expense")}
            >
              <ArrowUpRight
                size={18}
                color={type === "expense" ? "#FFFFFF" : theme.textSecondary}
              />
              <Text
                style={[
                  styles.typeText,
                  type === "expense" && styles.activeTypeText,
                ]}
              >
                Expense
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.typeOption,
                type === "income" && styles.incomeActive,
              ]}
              onPress={() => handleTypeChange("income")}
            >
              <ArrowDownLeft
                size={18}
                color={type === "income" ? "#FFFFFF" : theme.textSecondary}
              />
              <Text
                style={[
                  styles.typeText,
                  type === "income" && styles.activeTypeText,
                ]}
              >
                Income
              </Text>
            </Pressable>
          </View>

          {/* Amount */}
          <View
            ref={amountTarget as any}
            collapsable={false}
            style={styles.amountSection}
          >
            <Text style={styles.fieldLabel}>TRANSACTION AMOUNT</Text>

            <View style={styles.amountInputContainer}>
              <Text style={styles.currencySymbol}>₦</Text>
              <TextInput
                value={amount}
                onChangeText={handleAmountChange}
                placeholder="0.00"
                placeholderTextColor="#B7C0C0"
                keyboardType="decimal-pad"
                style={styles.amountInput}
                autoFocus={false}
              />
            </View>

            <Text style={styles.amountHint}>
              Enter the amount you want to record.
            </Text>
          </View>

          {/* Category */}
          <View
            ref={categoryTarget as any}
            collapsable={false}
            style={styles.fieldSection}
          >
            <Text style={styles.fieldLabel}>CATEGORY</Text>

            <Pressable
              style={styles.selectField}
              onPress={() => setCategoryModal(true)}
            >
              <View style={styles.fieldIcon}>
                <CircleDot size={19} color={theme.primary} />
              </View>

              <Text
                style={[styles.selectText, !category && styles.placeholderText]}
              >
                {category || "Choose a category"}
              </Text>

              <ChevronDown size={19} color={theme.textSecondary} />
            </Pressable>
          </View>

          {/* Date */}
          <View
            ref={dateTarget as any}
            collapsable={false}
            style={styles.fieldSection}
          >
            <Text style={styles.fieldLabel}>DATE</Text>

            <Pressable style={styles.selectField} onPress={openDatePicker}>
              <View style={styles.fieldIcon}>
                <CalendarDays size={19} color={theme.primary} />
              </View>

              <View style={styles.dateTextContainer}>
                <Text style={styles.selectText}>{formatDate(date)}</Text>
                <Text style={styles.fieldHint}>
                  You can select a previous date.
                </Text>
              </View>

              <ChevronDown size={19} color={theme.textSecondary} />
            </Pressable>
          </View>

          {/* Note */}
          <View
            ref={noteTarget as any}
            collapsable={false}
            style={styles.fieldSection}
          >
            <Text style={styles.fieldLabel}>NOTE (OPTIONAL)</Text>

            <View style={[styles.selectField, styles.noteField]}>
              <FileText size={19} color={theme.primary} />
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="What was this transaction for?"
                placeholderTextColor="#A1AAA9"
                style={styles.noteInput}
                multiline
                maxLength={180}
              />
            </View>
            <Text style={styles.characterCount}>{note.length}/180</Text>
          </View>

          {/* Summary */}
          {amount.length > 0 && Number(amount) > 0 && (
            <View style={styles.summary}>
              <View style={styles.summaryIcon}>
                {type === "income" ? (
                  <ArrowDownLeft size={19} color={theme.primary} />
                ) : (
                  <ArrowUpRight size={19} color="#D66A5E" />
                )}
              </View>

              <View style={styles.summaryText}>
                <Text style={styles.summaryTitle}>
                  {type === "income" ? "Income entry" : "Expense entry"}
                </Text>
                <Text style={styles.summarySubtitle}>
                  {category || "Select a category"} · {formatDate(date)}
                </Text>
              </View>

              <Text
                style={[
                  styles.summaryAmount,
                  type === "income" && styles.incomeAmount,
                ]}
              >
                {type === "income" ? "+" : "-"}
                {formatCurrency(Number(amount))}
              </Text>
            </View>
          )}

          {/* Save */}
          <View ref={saveTarget as any} collapsable={false}>
            <Pressable
              style={[styles.saveButton, saving && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Check size={19} color="#FFFFFF" />
                  <Text style={styles.saveButtonText}>Save transaction</Text>
                </>
              )}
            </Pressable>
          </View>

          <Text style={styles.footerText}>
            Your records are saved on this device.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Category modal */}
      <Modal
        visible={categoryModal}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setCategoryModal(false)}
          />

          <View style={styles.categorySheet}>
            {/* Fixed header */}
            <View style={styles.sheetHeader}>
              <View style={styles.sheetHeading}>
                <Text style={styles.sheetTitle}>Choose category</Text>
                <Text style={styles.sheetSubtitle}>
                  Select where this {type} belongs.
                </Text>
              </View>

              <Pressable
                style={styles.closeButton}
                onPress={() => setCategoryModal(false)}
                hitSlop={10}
              >
                <X size={20} color={theme.text} />
              </Pressable>
            </View>

            {/* Scrollable category list */}
            {categoriesLoading && type === "expense" ? (
              <View style={styles.categoryMessage}>
                <ActivityIndicator color={theme.primary} />
                <Text style={styles.categoryMessageText}>
                  Loading categories...
                </Text>
              </View>
            ) : categories.length === 0 ? (
              <View style={styles.categoryMessage}>
                <Text style={styles.categoryMessageText}>
                  No active categories available. Add or restore a category from
                  your budget settings.
                </Text>
              </View>
            ) : (
              <ScrollView
                style={styles.categoryList}
                contentContainerStyle={styles.categoryListContent}
                showsVerticalScrollIndicator={true}
                keyboardShouldPersistTaps="handled"
                nestedScrollEnabled
              >
                {categories.map((item) => (
                  <Pressable
                    key={item.id ?? item.name}
                    style={styles.categoryOption}
                    onPress={() => {
                      setCategory(item.name);
                      setCategoryId(item.id);
                      setCategoryModal(false);
                    }}
                  >
                    <View style={styles.categoryDot}>
                      <CircleDot size={17} color={theme.primary} />
                    </View>

                    <Text style={styles.categoryOptionText}>{item.name}</Text>

                    {category === item.name && (
                      <Check size={19} color={theme.primary} />
                    )}
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Android native date picker */}
      {Platform.OS === "android" && dateModal && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          maximumDate={new Date()}
          onChange={(event, selectedDate) => {
            handleAndroidDateChange(event, selectedDate);
            setDateModal(false);
          }}
        />
      )}

      {/* iOS date picker */}
      {Platform.OS === "ios" && (
        <Modal
          visible={dateModal}
          transparent
          animationType="slide"
          onRequestClose={() => setDateModal(false)}
        >
          <View style={styles.modalOverlay}>
            <Pressable
              style={styles.modalBackdrop}
              onPress={() => setDateModal(false)}
            />

            <View style={styles.dateSheet}>
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>Select transaction date</Text>
                <Pressable
                  style={styles.closeButton}
                  onPress={() => setDateModal(false)}
                >
                  <X size={20} />
                </Pressable>
              </View>

              <DateTimePicker
                value={dateDraft}
                mode="date"
                display="spinner"
                maximumDate={new Date()}
                onChange={(_, selectedDate) => {
                  if (selectedDate) setDateDraft(selectedDate);
                }}
                style={styles.iosDatePicker}
              />

              <Pressable
                style={styles.dateConfirmButton}
                onPress={() => {
                  setDate(dateDraft);
                  setDateModal(false);
                }}
              >
                <Text style={styles.saveButtonText}>Confirm date</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof Colors.light) =>
  StyleSheet.create({
    flex: { flex: 1 },

    safeArea: {
      flex: 1,
      backgroundColor: theme.background,
    },

    container: {
      paddingHorizontal: 22,
      paddingTop: 18,
      paddingBottom: 38,
    },

    header: { marginBottom: 25 },

    eyebrow: {
      color: theme.primary,
      fontSize: 10,
      letterSpacing: 1.6,
      fontFamily: "PlusJakartaSans_700Bold",
      marginBottom: 8,
    },

    title: {
      color: theme.text,
      fontSize: 26,
      fontFamily: "PlusJakartaSans_700Bold",
      letterSpacing: -0.8,
    },

    subtitle: {
      color: theme.textSecondary,
      fontSize: 13,
      fontFamily: "PlusJakartaSans_400Regular",
      marginTop: 5,
    },

    typeSwitcher: {
      flexDirection: "row",
      backgroundColor: theme.border,
      padding: 5,
      borderRadius: 14,
      marginBottom: 30,
    },

    typeOption: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      paddingVertical: 13,
      borderRadius: 10,
    },

    expenseActive: { backgroundColor: "#D66A5E" },
    incomeActive: { backgroundColor: theme.primary },

    typeText: {
      color: theme.textSecondary,
      fontSize: 13,
      fontFamily: "PlusJakartaSans_600SemiBold",
    },

    activeTypeText: { color: "#FFFFFF" },

    amountSection: { marginBottom: 29 },

    fieldLabel: {
      color: theme.textSecondary,
      fontSize: 10,
      letterSpacing: 1.3,
      fontFamily: "PlusJakartaSans_700Bold",
      marginBottom: 12,
    },

    amountInputContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      paddingBottom: 12,
    },

    currencySymbol: {
      fontSize: 29,
      color: theme.primary,
      fontFamily: "PlusJakartaSans_600SemiBold",
      marginRight: 9,
    },

    amountInput: {
      flex: 1,
      color: theme.text,
      fontSize: 37,
      fontFamily: "PlusJakartaSans_700Bold",
      padding: 0,
    },

    amountHint: {
      color: theme.textSecondary,
      fontSize: 11,
      fontFamily: "PlusJakartaSans_400Regular",
      marginTop: 9,
    },

    fieldSection: { marginBottom: 23 },

    selectField: {
      minHeight: 59,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 13,
      paddingHorizontal: 14,
      gap: 12,
    },

    fieldIcon: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: theme.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },

    selectText: {
      flex: 1,
      color: theme.text,
      fontSize: 13,
      fontFamily: "PlusJakartaSans_600SemiBold",
    },

    placeholderText: {
      color: theme.text,
      fontFamily: "PlusJakartaSans_400Regular",
    },

    dateTextContainer: {
      flex: 1,
      paddingVertical: 10,
    },

    fieldHint: {
      color: theme.textSecondary,
      fontSize: 10,
      fontFamily: "PlusJakartaSans_400Regular",
      marginTop: 3,
    },

    noteField: {
      alignItems: "flex-start",
      paddingVertical: 15,
    },

    noteInput: {
      flex: 1,
      minHeight: 48,
      color: theme.text,
      fontSize: 12,
      fontFamily: "PlusJakartaSans_400Regular",
      textAlignVertical: "top",
      padding: 0,
    },

    characterCount: {
      textAlign: "right",
      color: theme.textSecondary,
      fontSize: 10,
      marginTop: 6,
      fontFamily: "PlusJakartaSans_400Regular",
    },

    summary: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.primaryLight,
      borderRadius: 13,
      padding: 13,
      marginTop: 1,
      marginBottom: 22,
    },

    summaryIcon: {
      width: 37,
      height: 37,
      borderRadius: 11,
      backgroundColor: theme.surface,
      alignItems: "center",
      justifyContent: "center",
    },

    summaryText: {
      flex: 1,
      marginLeft: 10,
    },

    summaryTitle: {
      color: theme.text,
      fontSize: 11,
      fontFamily: "PlusJakartaSans_700Bold",
    },

    summarySubtitle: {
      color: theme.textSecondary,
      fontSize: 9,
      marginTop: 3,
      fontFamily: "PlusJakartaSans_400Regular",
    },

    summaryAmount: {
      color: "#D66A5E",
      fontSize: 11,
      fontFamily: "PlusJakartaSans_700Bold",
    },

    incomeAmount: { color: theme.primary },

    saveButton: {
      minHeight: 56,
      backgroundColor: theme.primary,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 9,
      marginTop: 5,
    },

    saveButtonDisabled: { opacity: 0.7 },

    saveButtonText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontFamily: "PlusJakartaSans_700Bold",
    },

    footerText: {
      textAlign: "center",
      color: theme.textSecondary,
      fontSize: 10,
      fontFamily: "PlusJakartaSans_400Regular",
      marginTop: 15,
    },

    modalOverlay: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: "rgba(10, 20, 28, 0.35)",
    },

    modalBackdrop: {
      ...StyleSheet.absoluteFill,
    },

    categorySheet: {
      height: "65%",
      backgroundColor: theme.surface,
      borderTopLeftRadius: 25,
      borderTopRightRadius: 25,
      paddingHorizontal: 22,
      paddingTop: 23,
      paddingBottom: 15,
      overflow: "hidden",
    },

    sheetHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 17,
    },

    sheetHeading: {
      flex: 1,
    },

    categoryList: {
      flex: 1,
    },

    categoryListContent: {
      paddingBottom: 15,
    },

    categoryMessage: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 15,
    },

    categoryMessageText: {
      color: theme.textSecondary,
      fontSize: 12,
      textAlign: "center",
      fontFamily: "PlusJakartaSans_400Regular",
      marginTop: 10,
    },

    sheetTitle: {
      color: theme.text,
      fontSize: 17,
      fontFamily: "PlusJakartaSans_700Bold",
    },

    sheetSubtitle: {
      color: theme.textSecondary,
      fontSize: 11,
      fontFamily: "PlusJakartaSans_400Regular",
      marginTop: 4,
    },

    closeButton: {
      width: 35,
      height: 35,
      borderRadius: 18,
      backgroundColor: theme.background,
      alignItems: "center",
      justifyContent: "center",
    },

    categoryOption: {
      minHeight: 51,
      flexDirection: "row",
      alignItems: "center",
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      gap: 12,
    },

    categoryDot: {
      width: 32,
      height: 32,
      borderRadius: 10,
      backgroundColor: theme.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },

    categoryOptionText: {
      flex: 1,
      color: theme.text,
      fontSize: 12,
      fontFamily: "PlusJakartaSans_600SemiBold",
    },

    dateSheet: {
      backgroundColor: theme.surface,
      borderTopLeftRadius: 25,
      borderTopRightRadius: 25,
      paddingHorizontal: 22,
      paddingTop: 23,
      paddingBottom: 30,
    },

    iosDatePicker: {
      height: 190,
      alignSelf: "center",
      width: "100%",
    },

    dateConfirmButton: {
      height: 52,
      backgroundColor: theme.primary,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 12,
    },
  });
