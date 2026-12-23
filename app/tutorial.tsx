
import { router } from "expo-router";
import {
  ArrowLeft,
  ArrowRight,
  ChartNoAxesCombined,
  ChartPie,
  Check,
  House,
  Plus,
  UserRound,
} from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppTheme } from "@/contexts/ThemeContext";
import { getCurrentUser } from "@/services/authService";
import { completeTutorial } from "@/services/tutorialService";

const steps = [
  {
    title: "Your financial home",
    description:
      "The Home icon takes you to your financial overview. See your balance, spending activity and how your money is doing at a glance.",
    label: "HOME",
    Icon: House,
  },
  {
    title: "Plan your budgets",
    description:
      "The Budgets icon lets you create spending limits, organise your expenses and keep track of how much you have left to spend.",
    label: "BUDGETS",
    Icon: ChartPie,
  },
  {
    title: "Record transactions",
    description:
      "Tap the central plus icon whenever you want to add an income or expense. Keeping your transactions updated helps Focus track your finances.",
    label: "ADD TRANSACTION",
    Icon: Plus,
  },
  {
    title: "Understand your spending",
    description:
      "The Insights icon gives you a clearer picture of your financial habits, spending patterns and progress over time.",
    label: "INSIGHTS",
    Icon: ChartNoAxesCombined,
  },
  {
    title: "Your account and settings",
    description:
      "The Profile icon gives you access to your personal details, preferences, app appearance and account settings.",
    label: "PROFILE",
    Icon: UserRound,
  },
];

export default function TutorialScreen() {
  const { theme } = useAppTheme();
  const [currentStep, setCurrentStep] = useState(0);
  const [isFinishing, setIsFinishing] = useState(false);

  const activeStep = steps[currentStep];
  const ActiveIcon = activeStep.Icon;
  const isLastStep = currentStep === steps.length - 1;

  const finishTutorial = async () => {
    if (isFinishing) return;

    setIsFinishing(true);

    try {
      const user = await getCurrentUser();

      if (!user) {
        router.replace("/(auth)/login");
        return;
      }

      await completeTutorial(user.id);
      router.replace("/(tabs)");
    } catch {
      setIsFinishing(false);
    }
  };

  const goBack = () => {
    if (currentStep > 0) {
      setCurrentStep((previous) => previous - 1);
    }
  };

  const goNext = () => {
    if (isLastStep) {
      void finishTutorial();
      return;
    }

    setCurrentStep((previous) => previous + 1);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <View style={styles.header}>
        <View style={styles.wordmarkContainer}>
          <Text style={[styles.wordmark, { color: theme.text }]}>
            FOCUS
          </Text>
          <View
            style={[styles.wordmarkDot, { backgroundColor: theme.primary }]}
          />
        </View>

        <Pressable
          onPress={() => void finishTutorial()}
          disabled={isFinishing}
          hitSlop={12}
        >
          <Text style={[styles.skipText, { color: theme.textSecondary }]}>
            Skip
          </Text>
        </Pressable>
      </View>

      <View style={styles.content}>
        <Text style={[styles.eyebrow, { color: theme.primary }]}>
          A QUICK TOUR
        </Text>

        <Text style={[styles.heading, { color: theme.text }]}>
          Everything you need to manage your money.
        </Text>

        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Here's a quick guide to the icons you'll find in Focus.
        </Text>

        <View
          style={[
            styles.iconCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: theme.primaryLight },
            ]}
          >
            <ActiveIcon
              size={43}
              color={theme.primary}
              strokeWidth={2}
            />
          </View>

          <Text style={[styles.stepLabel, { color: theme.primary }]}>
            {activeStep.label}
          </Text>

          <Text style={[styles.stepTitle, { color: theme.text }]}>
            {activeStep.title}
          </Text>

          <Text
            style={[
              styles.stepDescription,
              { color: theme.textSecondary },
            ]}
          >
            {activeStep.description}
          </Text>
        </View>

        <View style={styles.progressContainer}>
          {steps.map((step, index) => (
            <View
              key={step.label}
              style={[
                styles.progressDot,
                {
                  backgroundColor:
                    index <= currentStep ? theme.primary : theme.border,
                  width: index === currentStep ? 25 : 8,
                },
              ]}
            />
          ))}
        </View>

        <Text style={[styles.counter, { color: theme.textTertiary }]}>
          {currentStep + 1} OF {steps.length}
        </Text>
      </View>

      <View style={styles.footer}>
        <Pressable
          onPress={goBack}
          disabled={currentStep === 0 || isFinishing}
          style={[
            styles.backButton,
            {
              borderColor: theme.border,
              opacity: currentStep === 0 ? 0 : 1,
            },
          ]}
        >
          <ArrowLeft size={19} color={theme.text} />
        </Pressable>

        <Pressable
          onPress={goNext}
          disabled={isFinishing}
          style={[
            styles.nextButton,
            { backgroundColor: theme.primary },
            isFinishing && styles.disabledButton,
          ]}
        >
          {isFinishing ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.nextButtonText}>
                {isLastStep ? "Get started" : "Next"}
              </Text>
              {isLastStep ? (
                <Check size={19} color="#FFFFFF" />
              ) : (
                <ArrowRight size={19} color="#FFFFFF" />
              )}
            </>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 25,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
  },
  wordmarkContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  wordmark: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 23,
    letterSpacing: 2.5,
  },
  wordmarkDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginLeft: 3,
    marginTop: 11,
  },
  skipText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 12,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingBottom: 15,
  },
  eyebrow: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 12,
  },
  heading: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 27,
    lineHeight: 36,
    letterSpacing: -0.8,
  },
  subtitle: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 10,
  },
  iconCard: {
    marginTop: 32,
    borderWidth: 1,
    borderRadius: 23,
    paddingHorizontal: 22,
    paddingVertical: 30,
    alignItems: "center",
    minHeight: 285,
    justifyContent: "center",
  },
  iconCircle: {
    width: 92,
    height: 92,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  stepLabel: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 9,
    letterSpacing: 2,
    marginBottom: 9,
  },
  stepTitle: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 20,
    textAlign: "center",
    marginBottom: 10,
  },
  stepDescription: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 12,
    lineHeight: 21,
    textAlign: "center",
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 28,
  },
  progressDot: {
    height: 8,
    borderRadius: 5,
  },
  counter: {
    textAlign: "center",
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 13,
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingBottom: 20,
  },
  backButton: {
    width: 55,
    height: 55,
    borderWidth: 1,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  nextButton: {
    flex: 1,
    height: 55,
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  nextButtonText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 13,
    color: "#FFFFFF",
  },
  disabledButton: {
    opacity: 0.7,
  },
});
