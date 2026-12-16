// Per-icon import: the package root pulls every icon (~1,700) into the bundle.
import CircleAlert from "lucide-react-native/icons/circle-alert";
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { radii, spacing, textStyle, touchMin, useTheme } from "../theme";

type Props = TextInputProps & {
  label: string;
  error?: string;
};

export function TextField({ label, error, style, ...inputProps }: Props) {
  const theme = useTheme();

  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={theme.textMuted}
        style={[
          styles.input,
          { color: theme.text, backgroundColor: theme.surface, borderColor: error ? theme.error : theme.border },
          style,
        ]}
        {...inputProps}
      />
      {error ? (
        <View style={styles.errorRow}>
          <CircleAlert size={16} strokeWidth={2} color={theme.error} accessibilityElementsHidden importantForAccessibility="no" />
          <Text style={[styles.error, { color: theme.error }]}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  label: textStyle("caption"),
  input: {
    ...textStyle("body"),
    minHeight: touchMin,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderRadius: radii.md,
  },
  errorRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  error: textStyle("caption"),
});
