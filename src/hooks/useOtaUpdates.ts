import * as Updates from "expo-updates";
import { useEffect, useRef } from "react";
import { Alert, AppState, Platform } from "react-native";

const AUTO_CHECK_COOLDOWN_MS = 5 * 60 * 1000;

let isCheckingInFlight = false;
let lastAutoCheckAt = 0;
let hasPromptedForRestart = false;

export function isOtaUpdatesSupported(): boolean {
  return !__DEV__ && Platform.OS !== "web" && Updates.isEnabled;
}

function promptRestartToApplyUpdate() {
  if (hasPromptedForRestart) return;
  hasPromptedForRestart = true;

  Alert.alert(
    "Update Ready",
    "A new version of Modo Rmc Sales has been downloaded. Restart now to apply the latest changes?",
    [
      {
        text: "Later",
        style: "cancel",
        onPress: () => {
          // Allow prompting again on a future manual check or next foreground cycle
          hasPromptedForRestart = false;
        },
      },
      {
        text: "Restart Now",
        onPress: () => {
          Updates.reloadAsync().catch((err) => {
            hasPromptedForRestart = false;
            console.log("[OTA] Failed to reload app:", err);
          });
        },
      },
    ],
  );
}

/**
 * Checks Expo Updates for a new OTA bundle or rollback directive, downloads it,
 * and prompts the user to restart the app.
 */
export async function checkForOtaUpdate(options?: {
  manual?: boolean;
}): Promise<boolean> {
  const manual = Boolean(options?.manual);

  if (!isOtaUpdatesSupported()) {
    if (manual) {
      Alert.alert(
        "Updates Unavailable",
        __DEV__
          ? "Over-the-air updates only run in preview or production builds."
          : "Over-the-air updates are not enabled in this build.",
      );
    }
    return false;
  }

  if (isCheckingInFlight) {
    return false;
  }

  const now = Date.now();
  if (!manual && now - lastAutoCheckAt < AUTO_CHECK_COOLDOWN_MS) {
    return false;
  }

  isCheckingInFlight = true;
  if (!manual) {
    lastAutoCheckAt = now;
  }

  try {
    const checkResult = await Updates.checkForUpdateAsync();

    if (checkResult.isAvailable || checkResult.isRollBackToEmbedded) {
      const fetchResult = await Updates.fetchUpdateAsync();
      if (fetchResult.isNew || fetchResult.isRollBackToEmbedded) {
        if (manual) {
          hasPromptedForRestart = false;
        }
        promptRestartToApplyUpdate();
        return true;
      }
    }

    if (manual) {
      Alert.alert(
        "Up to Date",
        "You are already running the latest available version.",
      );
    }
    return false;
  } catch (err: any) {
    console.log("[OTA] Update check failed:", err?.message || err);
    if (manual) {
      Alert.alert(
        "Update Check Failed",
        err?.message || "Could not check for updates. Please try again later.",
      );
    }
    return false;
  } finally {
    isCheckingInFlight = false;
  }
}

/**
 * Listens for pending Expo launch updates and checks for new OTA updates
 * on mount and when the app returns to the foreground.
 */
export function useOtaUpdatesListener(): void {
  const { isUpdatePending } = Updates.useUpdates();
  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    if (isUpdatePending && isOtaUpdatesSupported()) {
      promptRestartToApplyUpdate();
    }
  }, [isUpdatePending]);

  useEffect(() => {
    if (!isOtaUpdatesSupported()) {
      return;
    }

    checkForOtaUpdate({ manual: false });

    const subscription = AppState.addEventListener("change", (nextAppState) => {
      const wasBackgrounded = /inactive|background/.test(appStateRef.current);
      appStateRef.current = nextAppState;

      if (wasBackgrounded && nextAppState === "active") {
        checkForOtaUpdate({ manual: false });
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);
}
