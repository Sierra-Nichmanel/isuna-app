import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const CURRENCIES = [
  { code: "NGN", name: "Nigerian Naira", symbol: "₦" },
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "GBP", name: "British Pound", symbol: "£" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GHS", name: "Ghanaian Cedi", symbol: "GH₵" },
  { code: "KES", name: "Kenyan Shilling", symbol: "KSh" },
  { code: "ZAR", name: "South African Rand", symbol: "R" },
];

interface SettingsContextType {
  currency: string;
  currencySymbol: string;
  setCurrency: (value: string) => Promise<void>;
  notifications: boolean;
  setNotifications: (value: boolean) => Promise<void>;
  aiInsights: boolean;
  setAIInsights: (value: boolean) => Promise<void>;
  formatMoney: (amount: number) => string;
}

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined,
);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState("NGN");
  const [notifications, setNotificationsState] = useState(true);
  const [aiInsights, setAIInsightsState] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const [savedCurrency, savedNotifications, savedAI] = await Promise.all([
          AsyncStorage.getItem("budgit_currency"),
          AsyncStorage.getItem("budgit_notifications"),
          AsyncStorage.getItem("budgit_ai_insights"),
        ]);

        if (savedCurrency && CURRENCIES.some((c) => c.code === savedCurrency)) {
          setCurrencyState(savedCurrency);
        }

        if (savedNotifications === "true" || savedNotifications === "false") {
          setNotificationsState(savedNotifications === "true");
        }

        if (savedAI === "true" || savedAI === "false") {
          setAIInsightsState(savedAI === "true");
        }
      } catch (error) {
        console.error("Unable to load app settings:", error);
      }
    };

    loadSettings();
  }, []);

  const setCurrency = async (value: string) => {
    if (!CURRENCIES.some((item) => item.code === value)) return;

    setCurrencyState(value);
    await AsyncStorage.setItem("budgit_currency", value);
  };

  const setNotifications = async (value: boolean) => {
    setNotificationsState(value);
    await AsyncStorage.setItem("budgit_notifications", JSON.stringify(value));
  };

  const setAIInsights = async (value: boolean) => {
    setAIInsightsState(value);
    await AsyncStorage.setItem("budgit_ai_insights", JSON.stringify(value));
  };

  const currencySymbol =
    CURRENCIES.find((item) => item.code === currency)?.symbol ?? "₦";

  const formatMoney = (amount: number) => {
    return `${currencySymbol}${amount.toLocaleString("en-NG", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  };

  return (
    <SettingsContext.Provider
      value={{
        currency,
        currencySymbol,
        setCurrency,
        notifications,
        setNotifications,
        aiInsights,
        setAIInsights,
        formatMoney,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useAppSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error("useAppSettings must be used inside SettingsProvider");
  }

  return context;
}
