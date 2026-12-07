import { useEffect, useState } from "react";
import { Keyboard, Platform, useWindowDimensions } from "react-native";

/**
 * Tracks active keyboard height while a modal or view is active so bottom sheets
 * can lift cleanly above the soft keyboard on both Android and iOS.
 */
export function useKeyboardHeight(isActive = true) {
  const { height: windowHeight } = useWindowDimensions();
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates?.height ?? 0);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const activeKeyboardHeight = isActive ? keyboardHeight : 0;
  const maxSheetHeight =
    activeKeyboardHeight > 0
      ? Math.max(220, windowHeight - activeKeyboardHeight - 48)
      : Math.round(windowHeight * 0.8);

  return {
    keyboardHeight: activeKeyboardHeight,
    maxSheetHeight,
  };
}
