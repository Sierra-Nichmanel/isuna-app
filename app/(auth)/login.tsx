import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ArrowRight, Check } from "lucide-react-native";

import { useAppTheme } from "@/contexts/ThemeContext";
import { Colors } from "@/constants/Colors";
import AuthInput from "@/components/auth/AuthInput";
import { loginUser } from "@/services/authService";

import AuthIllustration from "@/assets/brand/budgit_login_illustration_organised_spending.svg";

export default function LoginScreen() {
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (loading) return;

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      Alert.alert(
        "Missing information",
        "Please enter your email and password.",
      );
      return;
    }

    setLoading(true);

    try {
      await loginUser(cleanEmail, password);

      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert(
        "Login unsuccessful",
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAccount = () => {
    Alert.alert(
      "Explore ISUNA",
      "The demo account is not available in offline mode yet. Create your own local account to explore all the features.",
    );
  };

  const handleForgotPassword = () => {
    Alert.alert(
      "Password recovery",
      "Your account is stored securely on this device. Online password recovery will become available when ISUNA's backend authentication is connected. For now, please remember your password.",
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
        >
          {/* BRAND HEADER */}
          <View style={styles.header}>
            <View style={styles.wordmarkContainer}>
              <Text style={styles.wordmark}>ISUNA</Text>
              <View style={styles.wordmarkDot} />
            </View>
          </View>

          {/* LOGIN ILLUSTRATION */}
          <View style={styles.illustrationContainer}>
            <AuthIllustration
              width="100%"
              height={190}
              preserveAspectRatio="xMidYMid meet"
            />
          </View>

          {/* WELCOME SECTION */}
          <View style={styles.headingContainer}>
            <Text style={styles.eyebrow}>WELCOME BACK</Text>

            <Text style={styles.heading}>
              Your money,{"\n"}
              <Text style={styles.headingAccent}>in better shape.</Text>
            </Text>

            <Text style={styles.description}>
              Sign in to stay on top of your spending and keep your financial
              goals within reach.
            </Text>
          </View>

          {/* ACCOUNT INFORMATION */}
          <Pressable
            style={({ pressed }) => [
              styles.demoCard,
              pressed && styles.cardPressed,
            ]}
            onPress={handleDemoAccount}
          >
            <View style={styles.demoCardContent}>
              <Text style={styles.demoTitle}>New to ISUNA?</Text>

              <Text style={styles.demoDescription}>
                Create your own account to start exploring ISUNA. Your account
                works offline and stays on this device.
              </Text>
            </View>

            <Text style={styles.demoAction}>CREATE YOUR ACCOUNT</Text>
          </Pressable>

          {/* LOGIN FORM */}
          <View style={styles.form}>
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
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secure
              autoCapitalize="none"
            />

            {/* FORM OPTIONS */}
            <View style={styles.optionsRow}>
              <Pressable
                style={styles.rememberContainer}
                onPress={() => setRememberMe((previous) => !previous)}
              >
                <View
                  style={[styles.checkbox, rememberMe && styles.checkboxActive]}
                >
                  {rememberMe && <Check size={13} color="#FFFFFF" />}
                </View>

                <Text style={styles.rememberText}>Remember me</Text>
              </Pressable>

              <Pressable onPress={handleForgotPassword}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </Pressable>
            </View>

            {/* SIGN IN BUTTON */}
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.buttonPressed,
                loading && styles.buttonDisabled,
              ]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.primaryButtonText}>Sign in to ISUNA</Text>
                  <ArrowRight size={19} color="#FFFFFF" />
                </>
              )}
            </Pressable>
          </View>

          {/* SIGNUP FOOTER */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>New to ISUNA?</Text>

            <Pressable onPress={() => router.push("/(auth)/signup")}>
              <Text style={styles.footerLink}>Create an account</Text>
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

    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 25,
      paddingBottom: 40,
    },

    header: {
      paddingTop: 12,
      alignItems: "flex-start",
    },

    wordmarkContainer: {
      flexDirection: "row",
      alignItems: "center",
    },

    wordmark: {
      fontFamily: "PlusJakartaSans_800ExtraBold",
      fontSize: 27,
      letterSpacing: 2.5,
      color: theme.text,
    },

    wordmarkDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: theme.primary,
      marginLeft: 4,
      marginTop: 14,
    },

    illustrationContainer: {
      height: 190,
      justifyContent: "center",
      alignItems: "center",
      marginTop: 12,
      marginBottom: 8,
    },

    headingContainer: {
      marginBottom: 20,
    },

    eyebrow: {
      fontFamily: "PlusJakartaSans_700Bold",
      fontSize: 10,
      letterSpacing: 2,
      color: theme.primary,
      marginBottom: 11,
    },

    heading: {
      fontFamily: "PlusJakartaSans_800ExtraBold",
      fontSize: 31,
      lineHeight: 40,
      color: theme.text,
      letterSpacing: -1.1,
    },

    headingAccent: {
      color: theme.primary,
    },

    description: {
      fontFamily: "PlusJakartaSans_400Regular",
      fontSize: 13,
      lineHeight: 21,
      color: theme.textSecondary,
      marginTop: 11,
      maxWidth: 330,
    },

    demoCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.primary + "40",
      borderRadius: 14,
      padding: 15,
      marginBottom: 22,
      gap: 12,
    },

    cardPressed: {
      opacity: 0.8,
    },

    demoCardContent: {
      gap: 5,
    },

    demoTitle: {
      fontFamily: "PlusJakartaSans_700Bold",
      fontSize: 13,
      color: theme.text,
    },

    demoDescription: {
      fontFamily: "PlusJakartaSans_400Regular",
      fontSize: 11,
      lineHeight: 17,
      color: theme.textSecondary,
    },

    demoAction: {
      fontFamily: "PlusJakartaSans_700Bold",
      fontSize: 10,
      letterSpacing: 1,
      color: theme.primary,
    },

    form: {
      gap: 19,
    },

    optionsRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: -3,
    },

    rememberContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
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

    rememberText: {
      fontFamily: "PlusJakartaSans_500Medium",
      fontSize: 11,
      color: theme.textSecondary,
    },

    forgotText: {
      fontFamily: "PlusJakartaSans_600SemiBold",
      fontSize: 11,
      color: theme.primary,
    },

    primaryButton: {
      height: 56,
      borderRadius: 15,
      backgroundColor: theme.primary,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 12,
      marginTop: 7,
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
      opacity: 0.6,
    },

    footer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 5,
      marginTop: 28,
    },

    footerText: {
      fontFamily: "PlusJakartaSans_400Regular",
      fontSize: 12,
      color: theme.textSecondary,
    },

    footerLink: {
      fontFamily: "PlusJakartaSans_700Bold",
      fontSize: 12,
      color: theme.primary,
    },

    bottomNote: {
      textAlign: "center",
      fontFamily: "PlusJakartaSans_500Medium",
      fontSize: 10,
      color: theme.textTertiary,
      marginTop: 24,
    },
  });
