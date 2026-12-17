import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { ListItem } from "../components/ListItem";
import { TextField } from "../components/TextField";
import { radii, spacing, textStyle, useTheme } from "../theme";

// Dev-only gallery of the base components, in the current light/dark theme.
export default function ComponentsScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const [ean, setEan] = useState("");
  const [presses, setPresses] = useState(0);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.text }]}>{t("gallery.title")}</Text>

        <Text style={[styles.section, { color: theme.textMuted }]}>{t("gallery.buttons", { count: presses })}</Text>
        <Button label={t("gallery.add")} onPress={() => setPresses((n) => n + 1)} />
        <Button label={t("gallery.cancel")} variant="secondary" onPress={() => setPresses((n) => n + 1)} />
        <Button label={t("gallery.disabled")} disabled onPress={() => setPresses((n) => n + 1)} />

        <Text style={[styles.section, { color: theme.textMuted }]}>{t("gallery.textFields")}</Text>
        <TextField label={t("gallery.eanLabel")} placeholder="8001234567890" keyboardType="number-pad" value={ean} onChangeText={setEan} />
        <TextField label={t("gallery.nameLabel")} value="" error={t("gallery.nameRequired")} />

        <Text style={[styles.section, { color: theme.textMuted }]}>{t("gallery.card")}</Text>
        <Card>
          <Text style={[styles.cardTitle, { color: theme.text }]}>{t("gallery.yogurt")}</Text>
          <Text style={[styles.body, { color: theme.textMuted }]}>{t("gallery.jarsLeft", { count: 3 })}</Text>
        </Card>

        <Text style={[styles.section, { color: theme.textMuted }]}>{t("gallery.listItems")}</Text>
        <View style={styles.list}>
          <ListItem title={t("gallery.spaghetti")} subtitle={t("gallery.pasta")} trailing="320 g" onPress={() => {}} />
          <ListItem title={t("gallery.wholeMilk")} subtitle={t("gallery.dairy")} trailing={t("gallery.pieces", { count: 2 })} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.md },
  title: textStyle("display"),
  section: { ...textStyle("micro"), marginTop: spacing.lg, textTransform: "uppercase" },
  cardTitle: textStyle("cardTitle"),
  body: textStyle("body"),
  list: { gap: 1, borderRadius: radii.lg, overflow: "hidden" },
});
