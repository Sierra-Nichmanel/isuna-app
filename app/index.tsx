import { useAppTheme } from "@/contexts/ThemeContext";
import { getCurrentUser } from "@/services/authService";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, Easing, Image, StyleSheet, Text, View } from "react-native";

const SPLASH_DURATION = 3000;

export default function SplashScreen() {
  const { theme } = useAppTheme();

  const logoFade = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.75)).current;
  const brandFade = useRef(new Animated.Value(0)).current;
  const brandTranslate = useRef(new Animated.Value(15)).current;
  const taglineFade = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let isMounted = true;
    let navigationTimer: ReturnType<typeof setTimeout> | undefined;

    const startTime = Date.now();

    const animation = Animated.sequence([
      Animated.parallel([
        Animated.timing(logoFade, {
          toValue: 1,
          duration: 900,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 7,
          tension: 45,
          useNativeDriver: true,
        }),
      ]),

      Animated.parallel([
        Animated.timing(brandFade, {
          toValue: 1,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(brandTranslate, {
          toValue: 0,
          duration: 650,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]),

      Animated.timing(taglineFade, {
        toValue: 1,
        duration: 550,
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    const progressAnimation = Animated.timing(progress, {
      toValue: 1,
      duration: 2400,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    });

    progressAnimation.start();

    async function restoreSession() {
      let destination: "/(tabs)" | "/(auth)/login" = "/(auth)/login";

      try {
        const user = await getCurrentUser();

        if (user) {
          destination = "/(tabs)";
        }
      } catch {
        // If session restoration fails, show the login screen.
        destination = "/(auth)/login";
      }

      if (!isMounted) return;

      // Preserve the original 3-second splash duration.
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, SPLASH_DURATION - elapsed);

      navigationTimer = setTimeout(() => {
        if (isMounted) {
          router.replace(destination);
        }
      }, remaining);
    }

    void restoreSession();

    return () => {
      isMounted = false;
      animation.stop();
      progressAnimation.stop();

      if (navigationTimer) {
        clearTimeout(navigationTimer);
      }
    };
  }, [logoFade, logoScale, brandFade, brandTranslate, taglineFade, progress]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.centerContent}>
        {/* ISUNA app icon */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: logoFade,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <Image
            source={require("@/assets/images/icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Brand name */}
        <Animated.View
          style={{
            opacity: brandFade,
            transform: [{ translateY: brandTranslate }],
          }}
        >
          <View style={styles.wordmarkContainer}>
            <Text style={[styles.wordmark, { color: theme.text }]}>ISUNA</Text>

            <View
              style={[styles.wordmarkDot, { backgroundColor: theme.primary }]}
            />
          </View>
        </Animated.View>

        {/* Tagline */}
        <Animated.View style={{ opacity: taglineFade }}>
          <Text style={[styles.tagline, { color: theme.textSecondary }]}>
            Take control. Budget intentionally.
          </Text>
        </Animated.View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                backgroundColor: theme.primary,
                width: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0%", "100%"],
                }),
              },
            ]}
          />
        </View>

        <Text style={[styles.footerText, { color: theme.textTertiary }]}>
          YOUR FINANCES, WITH PURPOSE
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },

  centerContent: {
    alignItems: "center",
    justifyContent: "center",
  },

  logoContainer: {
    marginBottom: 22,
  },

  logo: {
    width: 112,
    height: 112,
  },

  wordmarkContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  wordmark: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 34,
    letterSpacing: 5,
  },

  wordmarkDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginLeft: 4,
    marginTop: 17,
  },

  tagline: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 12,
    letterSpacing: 0.3,
    marginTop: 15,
  },

  footer: {
    position: "absolute",
    bottom: 55,
    alignItems: "center",
    width: "100%",
    gap: 15,
  },

  progressTrack: {
    height: 3,
    width: 90,
    borderRadius: 5,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 5,
  },

  footerText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 8,
    letterSpacing: 2,
  },
});
