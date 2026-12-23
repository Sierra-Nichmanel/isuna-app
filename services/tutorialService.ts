
import AsyncStorage from "@react-native-async-storage/async-storage";

const TUTORIAL_KEY_PREFIX = "focus.tutorial.completed.";

export async function hasCompletedTutorial(
  userId: string,
): Promise<boolean> {
  const completed = await AsyncStorage.getItem(
    `${TUTORIAL_KEY_PREFIX}${userId}`,
  );

  return completed === "true";
}

export async function completeTutorial(userId: string): Promise<void> {
  await AsyncStorage.setItem(
    `${TUTORIAL_KEY_PREFIX}${userId}`,
    "true",
  );
}
