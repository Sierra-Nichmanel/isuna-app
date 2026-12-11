import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  TextInputProps,
} from "react-native";
import { Eye, EyeOff } from "lucide-react-native";

import { useAppTheme } from "@/contexts/ThemeContext";
import { Colors } from "@/constants/Colors";

interface AuthInputProps extends TextInputProps {
  label: string;
  secure?: boolean;
}

export default function AuthInput({
  label,
  secure = false,
  ...inputProps
}: AuthInputProps) {
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [passwordVisible, setPasswordVisible] = useState(false);

  const isSecure = secure && !passwordVisible;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputWrapper}>
        <TextInput
          {...inputProps}
          secureTextEntry={isSecure}
          placeholderTextColor={theme.textTertiary}
          selectionColor={theme.primary}
          style={styles.input}
        />

        {secure && (
          <Pressable
            onPress={() => setPasswordVisible((previous) => !previous)}
            style={styles.visibilityButton}
            hitSlop={10}
          >
            {passwordVisible ? (
              <EyeOff size={19} color={theme.textSecondary} />
            ) : (
              <Eye size={19} color={theme.textSecondary} />
            )}
          </Pressable>
        )}
      </View>
    </View>
  );
}

const createStyles = (theme: typeof Colors.light) =>
  StyleSheet.create({
    container: {
      gap: 9,
    },
    label: {
      fontFamily: "PlusJakartaSans_600SemiBold",
      fontSize: 13,
      color: theme.text,
    },
    inputWrapper: {
      minHeight: 54,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 14,
      backgroundColor: theme.surface,
      paddingHorizontal: 15,
    },
    input: {
      flex: 1,
      minHeight: 52,
      fontFamily: "PlusJakartaSans_500Medium",
      fontSize: 14,
      color: theme.text,
      paddingVertical: 10,
    },
    visibilityButton: {
      padding: 5,
      marginLeft: 8,
    },
  });
