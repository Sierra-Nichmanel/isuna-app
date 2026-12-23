
import { Tabs } from "expo-router";
import { View, StyleSheet } from "react-native";

import {
  House,
  ChartPie,
  Plus,
  ChartNoAxesCombined,
  UserRound,
} from "lucide-react-native";

import { useAppTheme } from "@/contexts/ThemeContext";
import { AppTourProvider } from "@/tour/TourFlow";

function TabNavigator() {
  const { theme } = useAppTheme();

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textTertiary,
        tabBarStyle: {
          backgroundColor: theme.tabBackground,
          height: 82,
          paddingTop: 10,
          paddingBottom: 12,
          borderTopWidth: 1,
          borderTopColor: theme.border,
          elevation: 1000,
          zIndex: 1000,
        },
        tabBarLabelStyle: {
          fontFamily: "PlusJakartaSans_600SemiBold",
          fontSize: 10,
          marginTop: 4,
        },
        tabBarIcon: ({ color, focused }) => {
          const iconSize = 22;
          const strokeWidth = focused ? 2.4 : 1.8;

          switch (route.name) {
            case "index":
              return (
                <House
                  size={iconSize}
                  color={color}
                  strokeWidth={strokeWidth}
                />
              );

            case "budgets":
              return (
                <ChartPie
                  size={iconSize}
                  color={color}
                  strokeWidth={strokeWidth}
                />
              );

            case "add":
              return (
                <View style={styles.addButton}>
                  <Plus
                    size={32}
                    color="#FFFFFF"
                    strokeWidth={2.5}
                  />
                </View>
              );

            case "insights":
              return (
                <ChartNoAxesCombined
                  size={iconSize}
                  color={color}
                  strokeWidth={strokeWidth}
                />
              );

            case "profile":
              return (
                <UserRound
                  size={iconSize}
                  color={color}
                  strokeWidth={strokeWidth}
                />
              );

            default:
              return null;
          }
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="budgets" options={{ title: "Budgets" }} />
      <Tabs.Screen name="add" options={{ title: "Add" }} />
      <Tabs.Screen name="insights" options={{ title: "Insights" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}

export default function TabLayout() {
  return (
    <AppTourProvider>
      <TabNavigator />
    </AppTourProvider>
  );
}

const styles = StyleSheet.create({
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#35BD91",
    alignItems: "center",
    justifyContent: "center",
    marginTop: -15,
  },
});
