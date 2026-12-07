import { ReactNode, useRef } from "react";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  TextInput,
  TextInputProps,
  ViewStyle,
} from "react-native";

interface FormInputBoxProps extends TextInputProps {
  icon?: ReactNode;
  rightAccessory?: ReactNode;
  disabled?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * Full-area touchable input wrapper so tapping anywhere inside the box
 * (including on the icon or padding) focuses the underlying TextInput on the first tap.
 */
export function FormInputBox({
  icon,
  rightAccessory,
  disabled = false,
  containerStyle,
  style,
  editable,
  ...textInputProps
}: FormInputBoxProps) {
  const inputRef = useRef<TextInput>(null);
  const isEditable = editable ?? !disabled;

  return (
    <Pressable
      style={[styles.box, disabled && styles.boxDisabled, containerStyle]}
      onPress={() => {
        if (isEditable) {
          inputRef.current?.focus();
        }
      }}
    >
      {icon}
      <TextInput
        ref={inputRef}
        editable={isEditable}
        placeholderTextColor="#94A3B8"
        {...textInputProps}
        style={[styles.input, disabled && styles.inputDisabled, style]}
      />
      {rightAccessory}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 10,
    minHeight: 46,
    height: 46,
  },
  boxDisabled: {
    backgroundColor: "#F1F5F9",
    borderColor: "#E2E8F0",
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 13,
    color: "#0F172A",
    paddingVertical: 0,
    textAlignVertical: "center",
  },
  inputDisabled: {
    color: "#64748B",
  },
});
