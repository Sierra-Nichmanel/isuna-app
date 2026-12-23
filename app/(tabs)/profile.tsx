import { router } from "expo-router";
import { useTourTarget } from "guideway";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  getCurrentUser,
  logoutUser,
  type LocalUser,
} from "@/services/authService";

import { Colors } from "@/constants/Colors";
import { CURRENCIES, useAppSettings } from "@/contexts/SettingsContext";
import { useAppTheme } from "@/contexts/ThemeContext";
import { useTourSectionReady } from "@/tour/TourFlow";
import { useTourFlow } from "@/tour/TourFlowContext";

import {
  Bell,
  BrainCircuit,
  Check,
  ChevronRight,
  CircleHelp,
  LogOut,
  Moon,
  PlayCircle,
  Settings2,
  ShieldCheck,
  UserRound,
  Users,
  Wallet,
  X,
} from "lucide-react-native";

const THEME_OPTIONS = [
  { label: "System", value: "system" },
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
] as const;

export default function ProfileScreen() {
  const { theme, preference, setPreference } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { replay } = useTourFlow();

  const {
    currency,
    setCurrency,
    notifications,
    setNotifications,
    aiInsights,
    setAIInsights,
  } = useAppSettings();

  const selectedCurrency =
    CURRENCIES.find((item) => item.code === currency) ?? CURRENCIES[0];

  const [currencyModal, setCurrencyModal] = useState(false);
  const [appearanceModal, setAppearanceModal] = useState(false);
  const [household] = useState("Not configured");
  const [currentUser, setCurrentUser] = useState<LocalUser | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const scrollRef = useRef<any>(null);

  // Guided tour targets
  const accountTarget = useTourTarget("profile-account", {
    scrollRef,
    index: 0,
  });

  const preferencesTarget = useTourTarget("profile-preferences", {
    scrollRef,
    index: 1,
  });

  const budgetingTarget = useTourTarget("profile-budgeting", {
    scrollRef,
    index: 2,
  });

  const intelligenceTarget = useTourTarget("profile-intelligence", {
    scrollRef,
    index: 3,
  });

  const supportTarget = useTourTarget("profile-support", {
    scrollRef,
    index: 4,
  });

  const logoutTarget = useTourTarget("profile-logout", {
    scrollRef,
    index: 5,
  });

  useTourSectionReady("profile");

  useEffect(() => {
    let isMounted = true;

    getCurrentUser().then((user) => {
      if (isMounted) {
        setCurrentUser(user);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const styles = useMemo(() => createStyles(theme), [theme]);

  const saveCurrency = async (code: string) => {
    await setCurrency(code);
    setCurrencyModal(false);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logoutUser();
      router.replace("/(auth)/login");
    } catch {
      setIsLoggingOut(false);

      Alert.alert(
        "Logout failed",
        "We couldn't end your session. Please try again.",
      );
    }
  };

  const confirmLogout = () => {
    Alert.alert(
      "Log out?",
      "Are you sure you want to log out of FOCUS? Your account and budgeting data will remain saved on this device.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Log out",
          style: "destructive",
          onPress: () => {
            void handleLogout();
          },
        },
      ],
    );
  };

  const showComingSoon = (feature: string) => {
    Alert.alert(
      feature,
      "This feature will be available in a future FOCUS update.",
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        ref={scrollRef as any}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
            <Text style={styles.heading}>Profile</Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable style={styles.replayButton} onPress={() => replay()}>
              <PlayCircle size={15} color={theme.primary} />
              <Text style={styles.replayButtonText}>Take tour</Text>
            </Pressable>

            <Pressable
              style={styles.headerButton}
              onPress={() => showComingSoon("Account settings")}
            >
              <Settings2 size={20} color={theme.text} />
            </Pressable>
          </View>
        </View>

        {/* Profile / Account */}
        <View
          ref={accountTarget as any}
          collapsable={false}
          style={styles.profileSection}
        >
          <View style={styles.avatar}>
            <UserRound size={30} color={theme.primary} />
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>
              {currentUser?.fullName ?? "FOCUS Member"}
            </Text>

            <Text style={styles.profileEmail}>
              {currentUser?.email ?? "Your account"}
            </Text>
          </View>

          <Pressable
            onPress={() => showComingSoon("Edit profile")}
            style={styles.editButton}
          >
            <Text style={styles.editButtonText}>Edit</Text>
          </Pressable>
        </View>

        {/* Preferences */}
        <View ref={preferencesTarget as any} collapsable={false}>
          <Text style={styles.sectionTitle}>PREFERENCES</Text>

          <View style={styles.section}>
            <Pressable
              style={styles.settingRow}
              onPress={() => setCurrencyModal(true)}
            >
              <View style={styles.settingIcon}>
                <Wallet size={19} color={theme.primary} />
              </View>

              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Currency</Text>
                <Text style={styles.settingDescription}>
                  {selectedCurrency.name}
                </Text>
              </View>

              <Text style={styles.valueText}>{selectedCurrency.symbol}</Text>
              <ChevronRight size={18} color={theme.textTertiary} />
            </Pressable>

            <View style={styles.separator} />

            <Pressable
              style={styles.settingRow}
              onPress={() => setAppearanceModal(true)}
            >
              <View style={styles.settingIcon}>
                <Moon size={19} color={theme.primary} />
              </View>

              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Appearance</Text>
                <Text style={styles.settingDescription}>
                  {preference.charAt(0).toUpperCase() + preference.slice(1)}{" "}
                  mode
                </Text>
              </View>

              <ChevronRight size={18} color={theme.textTertiary} />
            </Pressable>

            <View style={styles.separator} />

            <View style={styles.settingRow}>
              <View style={styles.settingIcon}>
                <Bell size={19} color={theme.primary} />
              </View>

              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Notifications</Text>
                <Text style={styles.settingDescription}>
                  Budget and transaction reminders
                </Text>
              </View>

              <Switch value={notifications} onValueChange={setNotifications} />
            </View>
          </View>
        </View>

        {/* Budgeting */}
        <View ref={budgetingTarget as any} collapsable={false}>
          <Text style={styles.sectionTitle}>BUDGETING</Text>

          <View style={styles.section}>
            <Pressable
              style={styles.settingRow}
              onPress={() => showComingSoon("Household preferences")}
            >
              <View style={styles.settingIcon}>
                <Users size={19} color={theme.primary} />
              </View>

              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Household type</Text>
                <Text style={styles.settingDescription}>{household}</Text>
              </View>

              <ChevronRight size={18} color={theme.textTertiary} />
            </Pressable>

            <View style={styles.separator} />

            <Pressable
              style={styles.settingRow}
              onPress={() => showComingSoon("Budget templates")}
            >
              <View style={styles.settingIcon}>
                <Settings2 size={19} color={theme.primary} />
              </View>

              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Budget templates</Text>
                <Text style={styles.settingDescription}>
                  Personalise your category allocations
                </Text>
              </View>

              <ChevronRight size={18} color={theme.textTertiary} />
            </Pressable>
          </View>
        </View>

        {/* Intelligence */}
        <View ref={intelligenceTarget as any} collapsable={false}>
          <Text style={styles.sectionTitle}>INTELLIGENCE</Text>

          <View style={styles.section}>
            <View style={styles.settingRow}>
              <View style={styles.settingIcon}>
                <BrainCircuit size={19} color={theme.primary} />
              </View>

              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>AI insights</Text>
                <Text style={styles.settingDescription}>
                  Personalised spending analysis
                </Text>
              </View>

              <Switch value={aiInsights} onValueChange={setAIInsights} />
            </View>
          </View>
        </View>

        {/* Support and Privacy */}
        <View ref={supportTarget as any} collapsable={false}>
          <Text style={styles.sectionTitle}>SUPPORT & PRIVACY</Text>

          <View style={styles.section}>
            <Pressable
              style={styles.settingRow}
              onPress={() => showComingSoon("Privacy and security")}
            >
              <View style={styles.settingIcon}>
                <ShieldCheck size={19} color={theme.primary} />
              </View>

              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Privacy & security</Text>
                <Text style={styles.settingDescription}>
                  Your data and account protection
                </Text>
              </View>

              <ChevronRight size={18} color={theme.textTertiary} />
            </Pressable>

            <View style={styles.separator} />

            <Pressable
              style={styles.settingRow}
              onPress={() => showComingSoon("Help and support")}
            >
              <View style={styles.settingIcon}>
                <CircleHelp size={19} color={theme.primary} />
              </View>

              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Help & support</Text>
                <Text style={styles.settingDescription}>
                  Get assistance with FOCUS
                </Text>
              </View>

              <ChevronRight size={18} color={theme.textTertiary} />
            </Pressable>
          </View>
        </View>

        {/* Logout */}
        <View ref={logoutTarget as any} collapsable={false}>
          <Pressable
            style={[styles.logoutButton, isLoggingOut && { opacity: 0.6 }]}
            onPress={confirmLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <ActivityIndicator size="small" color={theme.danger} />
            ) : (
              <LogOut size={18} color={theme.danger} />
            )}

            <Text style={styles.logoutText}>
              {isLoggingOut ? "Logging out..." : "Log out"}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.versionText}>FOCUS · Version 1.0.0</Text>
      </ScrollView>

      {/* Currency modal */}
      <Modal
        visible={currencyModal}
        transparent
        animationType="slide"
        onRequestClose={() => setCurrencyModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Select currency</Text>
                <Text style={styles.modalSubtitle}>
                  Choose your preferred display currency
                </Text>
              </View>

              <Pressable onPress={() => setCurrencyModal(false)}>
                <X size={22} color={theme.text} />
              </Pressable>
            </View>

            {CURRENCIES.map((item) => {
              const selected = currency === item.code;

              return (
                <Pressable
                  key={item.code}
                  style={styles.currencyRow}
                  onPress={() => saveCurrency(item.code)}
                >
                  <View style={styles.currencySymbol}>
                    <Text style={styles.currencySymbolText}>{item.symbol}</Text>
                  </View>

                  <View style={styles.settingText}>
                    <Text style={styles.settingTitle}>{item.name}</Text>
                    <Text style={styles.settingDescription}>{item.code}</Text>
                  </View>

                  {selected && <Check size={19} color={theme.primary} />}
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>

      {/* Appearance modal */}
      <Modal
        visible={appearanceModal}
        transparent
        animationType="slide"
        onRequestClose={() => setAppearanceModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Appearance</Text>
                <Text style={styles.modalSubtitle}>Choose how FOCUS looks</Text>
              </View>

              <Pressable onPress={() => setAppearanceModal(false)}>
                <X size={22} color={theme.text} />
              </Pressable>
            </View>

            {THEME_OPTIONS.map((option) => {
              const selected = preference === option.value;

              return (
                <Pressable
                  key={option.value}
                  style={styles.appearanceRow}
                  onPress={() => {
                    setPreference(option.value);
                    setAppearanceModal(false);
                  }}
                >
                  <Text style={styles.settingTitle}>{option.label}</Text>

                  {selected && <Check size={19} color={theme.primary} />}
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (theme: typeof Colors.light) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContent: {
      paddingHorizontal: 22,
      paddingTop: 18,
      paddingBottom: 45,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 26,
    },
    headerActions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
    },
    eyebrow: {
      fontSize: 10,
      letterSpacing: 1.5,
      fontFamily: "PlusJakartaSans_700Bold",
      color: theme.textSecondary,
      marginBottom: 5,
    },
    heading: {
      fontSize: 27,
      fontFamily: "PlusJakartaSans_800ExtraBold",
      color: theme.text,
    },
    headerButton: {
      height: 42,
      width: 42,
      borderRadius: 14,
      backgroundColor: theme.surface,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: theme.border,
    },
    replayButton: {
      height: 42,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingHorizontal: 11,
      borderRadius: 13,
      backgroundColor: theme.primaryLight,
    },
    replayButtonText: {
      fontSize: 10,
      fontFamily: "PlusJakartaSans_700Bold",
      color: theme.primary,
    },
    profileSection: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 20,
      paddingHorizontal: 17,
      backgroundColor: theme.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 30,
    },
    avatar: {
      width: 58,
      height: 58,
      borderRadius: 19,
      backgroundColor: theme.primaryLight,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
    },
    profileInfo: {
      flex: 1,
    },
    profileName: {
      fontSize: 15,
      fontFamily: "PlusJakartaSans_700Bold",
      color: theme.text,
    },
    profileEmail: {
      fontSize: 11,
      fontFamily: "PlusJakartaSans_400Regular",
      color: theme.textSecondary,
      marginTop: 3,
    },
    editButton: {
      paddingHorizontal: 13,
      paddingVertical: 8,
      borderRadius: 9,
      backgroundColor: theme.primaryLight,
    },
    editButtonText: {
      fontSize: 11,
      fontFamily: "PlusJakartaSans_700Bold",
      color: theme.primary,
    },
    sectionTitle: {
      fontSize: 10,
      fontFamily: "PlusJakartaSans_700Bold",
      letterSpacing: 1.3,
      color: theme.textSecondary,
      marginBottom: 12,
      marginLeft: 3,
    },
    section: {
      backgroundColor: theme.surface,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 15,
      marginBottom: 27,
    },
    settingRow: {
      minHeight: 76,
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
    },
    settingIcon: {
      width: 39,
      height: 39,
      borderRadius: 12,
      backgroundColor: theme.primaryLight,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    settingText: {
      flex: 1,
    },
    settingTitle: {
      fontSize: 12,
      fontFamily: "PlusJakartaSans_700Bold",
      color: theme.text,
    },
    settingDescription: {
      fontSize: 10,
      fontFamily: "PlusJakartaSans_400Regular",
      color: theme.textSecondary,
      marginTop: 4,
    },
    valueText: {
      fontSize: 12,
      fontFamily: "PlusJakartaSans_700Bold",
      color: theme.textSecondary,
      marginRight: 8,
    },
    separator: {
      height: 1,
      backgroundColor: theme.border,
      marginLeft: 51,
    },
    logoutButton: {
      height: 53,
      borderRadius: 14,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      marginTop: 2,
    },
    logoutText: {
      fontSize: 12,
      fontFamily: "PlusJakartaSans_700Bold",
      color: theme.danger,
    },
    versionText: {
      textAlign: "center",
      marginTop: 20,
      fontSize: 10,
      fontFamily: "PlusJakartaSans_400Regular",
      color: theme.textTertiary,
    },
    modalOverlay: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: "rgba(0,0,0,0.45)",
    },
    modalContent: {
      backgroundColor: theme.surface,
      borderTopLeftRadius: 25,
      borderTopRightRadius: 25,
      paddingHorizontal: 22,
      paddingTop: 24,
      paddingBottom: 35,
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 20,
    },
    modalTitle: {
      fontSize: 19,
      fontFamily: "PlusJakartaSans_800ExtraBold",
      color: theme.text,
    },
    modalSubtitle: {
      fontSize: 11,
      fontFamily: "PlusJakartaSans_400Regular",
      color: theme.textSecondary,
      marginTop: 5,
    },
    currencyRow: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: 65,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    currencySymbol: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: theme.primaryLight,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 13,
    },
    currencySymbolText: {
      fontSize: 13,
      fontFamily: "PlusJakartaSans_700Bold",
      color: theme.primary,
    },
    appearanceRow: {
      minHeight: 55,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
  });
