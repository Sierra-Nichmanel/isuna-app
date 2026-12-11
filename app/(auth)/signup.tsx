import { router } from "expo-router";
import { ArrowRight, Check, UserRound, Users } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AuthInput from "@/components/auth/AuthInput";
import { Colors } from "@/constants/Colors";
import { useAppTheme } from "@/contexts/ThemeContext";
import {
  registerUser,
  type Gender,
  type HouseholdStatus,
} from "@/services/authService";

import AuthIllustration from "@/assets/brand/budgit_signup_illustration_financial_growth.svg";

export default function SignupScreen() {
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [householdStatus, setHouseholdStatus] =
    useState<HouseholdStatus>("single");

  const [gender, setGender] = useState<Gender>("");

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async () => {
    if (isLoading) return;

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      Alert.alert(
        "Missing information",
        "Please complete all required fields.",
      );
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      Alert.alert("Invalid email", "Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        "Password too short",
        "Your password must contain at least 8 characters.",
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Passwords do not match", "Please check your passwords.");
      return;
    }

    if (!acceptedTerms) {
      Alert.alert(
        "Terms and conditions",
        "Please confirm that you agree to the terms before continuing.",
      );
      return;
    }

    setIsLoading(true);

    try {
      await registerUser({
        fullName: cleanName,
        email: cleanEmail,
        password,
        householdStatus,
        gender,
      });

      Alert.alert(
        "Account created!",
        "Your ISUNA account has been created successfully. You can now sign in.",
        [
          {
            text: "Continue to sign in",
            onPress: () => router.replace("/(auth)/login"),
          },
        ],
      );
    } catch (error) {
      Alert.alert(
        "Registration failed",
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
        >
          <View style={styles.header}>
            <View style={styles.wordmarkContainer}>
              <Text style={styles.wordmark}>ISUNA</Text>
              <View style={styles.wordmarkDot} />
            </View>

            <Pressable onPress={() => router.replace("/(auth)/login")}>
              <Text style={styles.signInLink}>Sign in</Text>
            </Pressable>
          </View>

          <View style={styles.illustrationContainer}>
            <AuthIllustration
              width="100%"
              height={145}
              preserveAspectRatio="xMidYMid meet"
            />
          </View>

          <View style={styles.headingContainer}>
            <Text style={styles.eyebrow}>START YOUR JOURNEY</Text>

            <Text style={styles.heading}>
              Make your money{"\n"}
              <Text style={styles.headingAccent}>work with purpose.</Text>
            </Text>

            <Text style={styles.description}>
              Create your account and start building better financial habits,
              one decision at a time.
            </Text>
          </View>

          <View style={styles.form}>
            <AuthInput
              label="Full name"
              placeholder="Enter your full name"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
              autoCorrect={false}
            />

            <AuthInput
              label="Email address"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <AuthInput
              label="Password"
              placeholder="Create a password (8+ characters)"
              value={password}
              onChangeText={setPassword}
              secure
              autoCapitalize="none"
            />

            <AuthInput
              label="Confirm password"
              placeholder="Enter your password again"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secure
              autoCapitalize="none"
            />

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your household</Text>

              <Text style={styles.sectionDescription}>
                Which best describes your household?
              </Text>

              <View style={styles.choiceRow}>
                <Pressable
                  onPress={() => setHouseholdStatus("single")}
                  style={[
                    styles.choiceCard,
                    householdStatus === "single" && styles.choiceCardActive,
                  ]}
                >
                  <UserRound
                    size={21}
                    color={
                      householdStatus === "single"
                        ? theme.primary
                        : theme.textSecondary
                    }
                  />

                  <Text
                    style={[
                      styles.choiceTitle,
                      householdStatus === "single" && styles.choiceTitleActive,
                    ]}
                  >
                    Single
                  </Text>

                  <Text style={styles.choiceDescription}>
                    Managing my own finances
                  </Text>

                  {householdStatus === "single" && (
                    <View style={styles.choiceCheck}>
                      <Check size={12} color="#FFFFFF" />
                    </View>
                  )}
                </Pressable>

                <Pressable
                  onPress={() => setHouseholdStatus("married")}
                  style={[
                    styles.choiceCard,
                    householdStatus === "married" && styles.choiceCardActive,
                  ]}
                >
                  <Users
                    size={21}
                    color={
                      householdStatus === "married"
                        ? theme.primary
                        : theme.textSecondary
                    }
                  />

                  <Text
                    style={[
                      styles.choiceTitle,
                      householdStatus === "married" && styles.choiceTitleActive,
                    ]}
                  >
                    Married
                  </Text>

                  <Text style={styles.choiceDescription}>
                    Managing a household
                  </Text>

                  {householdStatus === "married" && (
                    <View style={styles.choiceCheck}>
                      <Check size={12} color="#FFFFFF" />
                    </View>
                  )}
                </Pressable>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Gender <Text style={styles.optionalText}>Optional</Text>
              </Text>

              <View style={styles.genderRow}>
                {(["male", "female"] as const).map((option) => (
                  <Pressable
                    key={option}
                    onPress={() =>
                      setGender((previous) =>
                        previous === option ? "" : option,
                      )
                    }
                    style={[
                      styles.genderOption,
                      gender === option && styles.genderOptionActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.genderText,
                        gender === option && styles.genderTextActive,
                      ]}
                    >
                      {option === "male" ? "Male" : "Female"}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <Pressable
              style={styles.termsRow}
              onPress={() => setAcceptedTerms((previous) => !previous)}
            >
              <View
                style={[
                  styles.checkbox,
                  acceptedTerms && styles.checkboxActive,
                ]}
              >
                {acceptedTerms && <Check size={13} color="#FFFFFF" />}
              </View>

              <Text style={styles.termsText}>
                I agree to the ISUNA terms of service and privacy policy.
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.buttonPressed,
                isLoading && styles.buttonDisabled,
              ]}
              onPress={handleSignup}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.primaryButtonText}>Create account</Text>
                  <ArrowRight size={19} color="#FFFFFF" />
                </>
              )}
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account?</Text>

            <Pressable onPress={() => router.replace("/(auth)/login")}>
              <Text style={styles.footerLink}>Sign in</Text>
            </Pressable>
          </View>

          <Text style={styles.bottomNote}>
            Take control. Budget intentionally.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof Colors.light) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.background,
    },
    keyboardContainer: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 25,
      paddingBottom: 40,
    },
    header: {
      paddingTop: 10,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    wordmarkContainer: {
      flexDirection: "row",
      alignItems: "center",
    },
    wordmark: {
      fontFamily: "PlusJakartaSans_800ExtraBold",
      fontSize: 25,
      letterSpacing: 2.5,
      color: theme.text,
    },
    wordmarkDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: theme.primary,
      marginLeft: 3,
      marginTop: 12,
    },
    signInLink: {
      fontFamily: "PlusJakartaSans_700Bold",
      fontSize: 12,
      color: theme.primary,
    },
    illustrationContainer: {
      height: 145,
      justifyContent: "center",
      alignItems: "center",
      marginTop: 8,
      marginBottom: 7,
    },
    headingContainer: {
      marginBottom: 23,
    },
    eyebrow: {
      fontFamily: "PlusJakartaSans_700Bold",
      fontSize: 10,
      letterSpacing: 2,
      color: theme.primary,
      marginBottom: 10,
    },
    heading: {
      fontFamily: "PlusJakartaSans_800ExtraBold",
      fontSize: 29,
      lineHeight: 38,
      color: theme.text,
      letterSpacing: -1,
    },
    headingAccent: {
      color: theme.primary,
    },
    description: {
      fontFamily: "PlusJakartaSans_400Regular",
      fontSize: 12,
      lineHeight: 20,
      color: theme.textSecondary,
      marginTop: 10,
      maxWidth: 330,
    },
    form: {
      gap: 18,
    },
    section: {
      gap: 10,
      marginTop: 2,
    },
    sectionTitle: {
      fontFamily: "PlusJakartaSans_700Bold",
      fontSize: 13,
      color: theme.text,
    },
    sectionDescription: {
      fontFamily: "PlusJakartaSans_400Regular",
      fontSize: 11,
      color: theme.textSecondary,
      marginTop: -5,
    },
    optionalText: {
      fontFamily: "PlusJakartaSans_400Regular",
      fontSize: 10,
      color: theme.textTertiary,
    },
    choiceRow: {
      flexDirection: "row",
      gap: 11,
    },
    choiceCard: {
      flex: 1,
      minHeight: 112,
      padding: 13,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surface,
      gap: 7,
      position: "relative",
    },
    choiceCardActive: {
      borderColor: theme.primary,
      backgroundColor: theme.primaryLight,
    },
    choiceTitle: {
      fontFamily: "PlusJakartaSans_700Bold",
      fontSize: 12,
      color: theme.text,
    },
    choiceTitleActive: {
      color: theme.primary,
    },
    choiceDescription: {
      fontFamily: "PlusJakartaSans_400Regular",
      fontSize: 9,
      lineHeight: 14,
      color: theme.textSecondary,
      maxWidth: 125,
    },
    choiceCheck: {
      position: "absolute",
      top: 10,
      right: 10,
      width: 19,
      height: 19,
      borderRadius: 10,
      backgroundColor: theme.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    genderRow: {
      flexDirection: "row",
      gap: 10,
    },
    genderOption: {
      flex: 1,
      height: 43,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surface,
    },
    genderOptionActive: {
      borderColor: theme.primary,
      backgroundColor: theme.primaryLight,
    },
    genderText: {
      fontFamily: "PlusJakartaSans_600SemiBold",
      fontSize: 11,
      color: theme.textSecondary,
    },
    genderTextActive: {
      color: theme.primary,
    },
    termsRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginTop: 1,
    },
    checkbox: {
      width: 19,
      height: 19,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.surface,
    },
    checkboxActive: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    termsText: {
      flex: 1,
      fontFamily: "PlusJakartaSans_400Regular",
      fontSize: 10,
      lineHeight: 16,
      color: theme.textSecondary,
    },
    primaryButton: {
      height: 55,
      borderRadius: 15,
      backgroundColor: theme.primary,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 12,
      marginTop: 3,
    },
    primaryButtonText: {
      fontFamily: "PlusJakartaSans_700Bold",
      fontSize: 14,
      color: "#FFFFFF",
    },
    buttonPressed: {
      opacity: 0.85,
      transform: [{ scale: 0.99 }],
    },
    buttonDisabled: {
      opacity: 0.7,
    },
    footer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 5,
      marginTop: 25,
    },
    footerText: {
      fontFamily: "PlusJakartaSans_400Regular",
      fontSize: 11,
      color: theme.textSecondary,
    },
    footerLink: {
      fontFamily: "PlusJakartaSans_700Bold",
      fontSize: 11,
      color: theme.primary,
    },
    bottomNote: {
      textAlign: "center",
      fontFamily: "PlusJakartaSans_500Medium",
      fontSize: 10,
      color: theme.textTertiary,
      marginTop: 22,
    },
  });
