
import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import type { TooltipRenderProps } from "guideway";
import { useTourFlow } from "./TourFlowContext";

export function TourTooltip({
  step,
  stepIndex,
  totalSteps,
  isFirst,
  isLast,
}: TooltipRenderProps) {
  const { next, back, skip } = useTourFlow();

  const title = step.title ?? "Explore FOCUS";
  const description =
    typeof step.body === "string"
      ? step.body
      : "Discover this part of your app.";

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.eyebrow}>FOCUS GUIDE</Text>

        <Pressable onPress={skip} hitSlop={10}>
          <Text style={styles.skipText}>Skip tour</Text>
        </Pressable>
      </View>

      <Text style={styles.title}>{title}</Text>

      <Text style={styles.description}>{description}</Text>

      <View style={styles.progressContainer}>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${((stepIndex + 1) / totalSteps) * 100}%`,
              },
            ]}
          />
        </View>

        <Text style={styles.counter}>
          {stepIndex + 1} of {totalSteps}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={() => back(isFirst)}
          disabled={isFirst}
          style={[
            styles.backButton,
            isFirst && styles.disabledButton,
          ]}
        >
          <Text
            style={[
              styles.backText,
              isFirst && styles.disabledText,
            ]}
          >
            Back
          </Text>
        </Pressable>

        <Pressable
          onPress={() => next(isLast)}
          style={styles.nextButton}
        >
          <Text style={styles.nextText}>
            {isLast ? "Continue" : "Next"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 310,
    backgroundColor: "#14231F",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#29463C",
    padding: 16,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  eyebrow: {
    color: "#53C99D",
    fontSize: 8,
    letterSpacing: 1.4,
    fontFamily: "PlusJakartaSans_700Bold",
  },

  skipText: {
    color: "#A8BBB3",
    fontSize: 10,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    marginBottom: 6,
  },

  description: {
    color: "#C1D0CA",
    fontSize: 11,
    lineHeight: 17,
    fontFamily: "PlusJakartaSans_400Regular",
  },

  progressContainer: {
    marginTop: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  progressTrack: {
    flex: 1,
    height: 4,
    backgroundColor: "#30443D",
    borderRadius: 5,
    overflow: "hidden",
  },

  progressFill: {
    height: 4,
    backgroundColor: "#53C99D",
    borderRadius: 5,
  },

  counter: {
    color: "#A8BBB3",
    fontSize: 9,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 15,
    gap: 10,
  },

  backButton: {
    minWidth: 75,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#496057",
  },

  backText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },

  disabledButton: {
    opacity: 0.35,
  },

  disabledText: {
    color: "#A8BBB3",
  },

  nextButton: {
    flex: 1,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#35BD91",
  },

  nextText: {
    color: "#10221B",
    fontSize: 11,
    fontFamily: "PlusJakartaSans_700Bold",
  },
});
