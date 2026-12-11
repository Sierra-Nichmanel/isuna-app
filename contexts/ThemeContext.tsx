import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

export type ThemePreference = "system" | "light" | "dark";

type ThemeColors = typeof Colors.light;

interface ThemeContextType {
  preference: ThemePreference;
  setPreference: (value: ThemePreference) => void;
  theme: ThemeColors;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = "budgit_theme_preference";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>("system");

  useEffect(() => {
    const loadPreference = async () => {
      try {
        const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);

        if (saved === "system" || saved === "light" || saved === "dark") {
          setPreferenceState(saved);
        }
      } catch (error) {
        console.error("Unable to load theme preference:", error);
      }
    };

    loadPreference();
  }, []);

  const setPreference = async (value: ThemePreference) => {
    setPreferenceState(value);

    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, value);
    } catch (error) {
      console.error("Unable to save theme preference:", error);
    }
  };

  const isDark =
    preference === "system" ? systemScheme === "dark" : preference === "dark";

  const theme = isDark ? Colors.dark : Colors.light;

  const contextValue = useMemo(
    () => ({
      preference,
      setPreference,
      theme,
      isDark,
    }),
    [preference, theme, isDark],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useAppTheme must be used inside ThemeProvider");
  }

  return context;
}
