import Ionicons from "@expo/vector-icons/Ionicons";
import { useRef } from "react";
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useKeyboardHeight } from "../hooks/useKeyboardHeight";

export interface SearchablePickerItem<T = unknown> {
  id: number | string | null;
  label: string;
  subLabel?: string;
  data?: T;
}

interface SearchablePickerModalProps<T = unknown> {
  visible: boolean;
  title: string;
  subtitle?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  searchValue: string;
  onSearchChange: (text: string) => void;
  items: SearchablePickerItem<T>[];
  selectedId: number | string | null;
  onSelect: (item: SearchablePickerItem<T>) => void;
  onClose: () => void;
}

export function SearchablePickerModal<T = unknown>({
  visible,
  title,
  subtitle,
  searchPlaceholder = "Search...",
  emptyText = "No matches found",
  searchValue,
  onSearchChange,
  items,
  selectedId,
  onSelect,
  onClose,
}: SearchablePickerModalProps<T>) {
  const { keyboardHeight, maxSheetHeight } = useKeyboardHeight(visible);
  const searchInputRef = useRef<TextInput>(null);

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.overlay,
          keyboardHeight > 0 && { paddingBottom: keyboardHeight },
        ]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View
          style={[
            styles.sheet,
            { maxHeight: maxSheetHeight },
            keyboardHeight > 0 && styles.sheetWithKeyboard,
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.title}>{title}</Text>
              {subtitle ? (
                <Text style={styles.subtitle}>{subtitle}</Text>
              ) : null}
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Search Box */}
          <Pressable
            style={styles.searchBox}
            onPress={() => searchInputRef.current?.focus()}
          >
            <Ionicons name="search" size={17} color="#94A3B8" />
            <TextInput
              ref={searchInputRef}
              style={styles.searchInput}
              placeholder={searchPlaceholder}
              placeholderTextColor="#94A3B8"
              value={searchValue}
              onChangeText={onSearchChange}
              clearButtonMode="while-editing"
              autoFocus
            />
            {searchValue.length > 0 && (
              <TouchableOpacity
                onPress={() => onSearchChange("")}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </Pressable>

          {/* Filtered List */}
          <FlatList
            data={items}
            keyExtractor={(item) => String(item.id ?? "null-id")}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={true}
            renderItem={({ item }) => {
              const isSelected = item.id === selectedId;
              return (
                <TouchableOpacity
                  style={[styles.itemRow, isSelected && styles.itemRowSelected]}
                  onPress={() => {
                    onSelect(item);
                    onClose();
                  }}
                  activeOpacity={0.7}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.itemLabel,
                        isSelected && styles.itemLabelSelected,
                      ]}
                    >
                      {item.label}
                    </Text>
                    {item.subLabel ? (
                      <Text style={styles.itemSub}>{item.subLabel}</Text>
                    ) : null}
                  </View>
                  {isSelected && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color="#2563EB"
                    />
                  )}
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>{emptyText}</Text>
              </View>
            }
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: Platform.OS === "ios" ? 36 : 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 10,
  },
  sheetWithKeyboard: {
    paddingBottom: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    fontSize: 14,
    color: "#0F172A",
    paddingVertical: 0,
  },
  list: {
    flexShrink: 1,
  },
  listContent: {
    paddingBottom: 12,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    borderRadius: 8,
  },
  itemRowSelected: {
    backgroundColor: "#EFF6FF",
  },
  itemLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
  },
  itemLabelSelected: {
    color: "#2563EB",
    fontWeight: "700",
  },
  itemSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  emptyContainer: {
    paddingVertical: 24,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 13,
    color: "#94A3B8",
  },
});
