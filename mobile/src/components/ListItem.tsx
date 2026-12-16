import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { spacing, textStyle, touchMin, useTheme } from "../theme";

type Props = {
  title: string;
  subtitle?: string;
  trailing?: string;
  leading?: ReactNode;
  onPress?: () => void;
};

export function ListItem({ title, subtitle, trailing, leading, onPress }: Props) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { backgroundColor: pressed ? theme.surfaceAlt : theme.surface }]}
    >
      {leading}
      <View style={styles.texts}>
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: theme.textMuted }]}>{subtitle}</Text> : null}
      </View>
      {trailing ? <Text style={[styles.trailing, { color: theme.text }]}>{trailing}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: touchMin,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  texts: { flex: 1 },
  title: textStyle("bodyStrong"),
  subtitle: textStyle("caption"),
  // Tabular digits keep quantities aligned in a column (DESIGN.md, "Numeri chiari").
  trailing: { ...textStyle("bodyStrong"), fontVariant: ["tabular-nums"] },
});
