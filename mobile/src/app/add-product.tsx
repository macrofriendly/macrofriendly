import { Link, router } from "expo-router";
import type { ParseKeys } from "i18next";
// Per-icon import: the package root pulls every icon (~1,700) into the bundle.
import CircleAlert from "lucide-react-native/icons/circle-alert";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { TextField } from "../components/TextField";
import {
  completeProduct,
  deleteProduct,
  fetchFromOff,
  findSaved,
  parseAmount,
  parseEan,
  requiredFields,
  saveProduct,
  type ProductDraft,
  type RequiredField,
  type SavedProduct,
} from "../lib/products";
import { macroColors, radii, spacing, textStyle, touchMin, useTheme } from "../theme";

const nutrientRows = [
  { field: "energy_kcal", label: "addProduct.energy", unit: "kcal", macro: null },
  { field: "carbs_g", label: "addProduct.carbs", unit: "g", macro: "carbs" },
  { field: "protein_g", label: "addProduct.protein", unit: "g", macro: "protein" },
  { field: "fat_g", label: "addProduct.fat", unit: "g", macro: "fat" },
] as const;

const fieldLabels = {
  name: "addProduct.nameField",
  energy_kcal: "addProduct.energyField",
  carbs_g: "addProduct.carbsField",
  protein_g: "addProduct.proteinField",
  fat_g: "addProduct.fatField",
} as const;

export default function AddProductScreen() {
  const theme = useTheme();
  const macros = macroColors[useColorScheme() === "dark" ? "dark" : "light"];
  const { t, i18n } = useTranslation();
  const [code, setCode] = useState("");
  const [product, setProduct] = useState<ProductDraft | SavedProduct>();
  const [typed, setTyped] = useState<Partial<Record<RequiredField, string>>>({});
  const [codeError, setCodeError] = useState<ParseKeys>();
  const [actionError, setActionError] = useState<ParseKeys>();
  const [status, setStatus] = useState<ParseKeys>();
  const [busy, setBusy] = useState(false);

  const saved = product && "id" in product ? product : undefined;
  const complete = product && !saved ? completeProduct(product, typed) : null;
  const missing = product ? requiredFields.filter((field) => product[field] === null) : [];

  function reset() {
    setProduct(undefined);
    setTyped({});
    setCodeError(undefined);
    setActionError(undefined);
    setStatus(undefined);
  }

  // Runs one request at a time.
  async function run(request: () => Promise<void>, onError: () => void) {
    setBusy(true);
    setActionError(undefined);
    try {
      await request();
    } catch {
      onError();
    } finally {
      setBusy(false);
    }
  }

  function search() {
    reset();
    const ean = parseEan(code);
    if (!ean) {
      setCodeError("addProduct.invalidCode");
      return;
    }
    void run(
      async () => {
        const result = (await findSaved(ean)) ?? (await fetchFromOff(ean, i18n.resolvedLanguage ?? "en"));
        if (result === "notFound") setStatus("addProduct.notFound");
        else if (result === "busy") setStatus("addProduct.busy");
        else setProduct(result);
      },
      () => setCodeError("addProduct.connectionError"),
    );
  }

  function save() {
    if (!complete) return;
    void run(
      async () => setProduct(await saveProduct(complete)),
      () => setActionError("addProduct.saveError"),
    );
  }

  function confirmDelete(id: string) {
    Alert.alert(t("addProduct.deleteTitle"), t("addProduct.deleteMessage"), [
      { text: t("addProduct.cancel"), style: "cancel" },
      {
        text: t("addProduct.delete"),
        style: "destructive",
        onPress: () =>
          void run(
            async () => {
              await deleteProduct(id);
              reset();
              setStatus("addProduct.deleted");
            },
            () => setActionError("addProduct.deleteError"),
          ),
      },
    ]);
  }

  const format = (value: number) => value.toLocaleString(i18n.resolvedLanguage, { maximumFractionDigits: 2 });

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      {/* Edge-to-edge Android does not resize for the keyboard; iOS uses the ScrollView insets below. */}
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "android" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          <Button
            label={t("addProduct.back")}
            variant="secondary"
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
          />
          <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
            {t("addProduct.title")}
          </Text>
          <TextField
            label={t("addProduct.eanLabel")}
            value={code}
            onChangeText={(text) => {
              setCode(text);
              reset();
            }}
            keyboardType="number-pad"
            editable={!busy}
            error={codeError && t(codeError)}
          />
          <Button label={t("addProduct.search")} disabled={busy} onPress={search} />
          <Button label={t("addProduct.camera")} variant="secondary" disabled onPress={() => {}} />

          {status ? (
            <Text accessibilityLiveRegion="polite" style={[styles.body, { color: theme.text }]}>
              {t(status)}
            </Text>
          ) : null}

          {product ? (
            <Card>
              {product.name !== null ? <Text style={[styles.name, { color: theme.text }]}>{product.name}</Text> : null}
              {product.brand !== null ? <Text style={[styles.caption, { color: theme.textMuted }]}>{product.brand}</Text> : null}
              {missing.length > 0 ? (
                <Text style={[styles.chip, { color: theme.text, backgroundColor: theme.surfaceAlt }]}>
                  {t("addProduct.incomplete")}
                </Text>
              ) : null}
              <Text style={[styles.caption, { color: theme.textMuted }]}>
                {t("addProduct.per100", { unit: product.base_unit })}
              </Text>
              {nutrientRows.map(({ field, label, unit, macro }) => {
                const value = product[field];
                if (value === null) return null;
                return (
                  <View key={field} accessible style={styles.row}>
                    <View style={[styles.dot, macro && { backgroundColor: macros[macro].bar }]} />
                    <Text style={[styles.rowLabel, { color: theme.text }]}>{t(label)}</Text>
                    <Text style={[styles.value, { color: theme.text }]}>
                      {format(value)} {unit}
                    </Text>
                  </View>
                );
              })}
            </Card>
          ) : null}

          {product && !saved && missing.length > 0 ? (
            <>
              <Text accessibilityLiveRegion="polite" style={[styles.body, { color: theme.text }]}>
                {t("addProduct.fillMissing")}
              </Text>
              {missing.map((field) => {
                const value = typed[field] ?? "";
                const invalid = field !== "name" && value.trim() !== "" && parseAmount(value) === null;
                return (
                  <TextField
                    key={field}
                    label={t(fieldLabels[field])}
                    value={value}
                    onChangeText={(text) => setTyped((current) => ({ ...current, [field]: text }))}
                    keyboardType={field === "name" ? "default" : "decimal-pad"}
                    editable={!busy}
                    error={invalid ? t("addProduct.invalidNumber") : undefined}
                  />
                );
              })}
            </>
          ) : null}

          {product && !saved ? (
            <Button label={t("addProduct.save")} disabled={busy || !complete} onPress={save} />
          ) : null}

          {saved ? (
            <>
              <Text accessibilityLiveRegion="polite" style={[styles.body, { color: theme.text }]}>
                {t("addProduct.saved")}
              </Text>
              <Button
                label={t("addProduct.deleteProduct")}
                variant="secondary"
                disabled={busy}
                onPress={() => confirmDelete(saved.id)}
              />
            </>
          ) : null}

          {actionError ? (
            <View accessibilityLiveRegion="polite" style={styles.row}>
              <CircleAlert size={16} strokeWidth={2} color={theme.error} accessibilityElementsHidden importantForAccessibility="no" />
              <Text style={[styles.rowLabel, { color: theme.error }]}>{t(actionError)}</Text>
            </View>
          ) : null}

          <Link href="https://world.openfoodfacts.org/terms-of-use" asChild>
            <Pressable accessibilityRole="link" style={styles.link}>
              <Text style={[styles.linkText, { color: theme.primary }]}>{t("addProduct.attribution")}</Text>
            </Pressable>
          </Link>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  title: textStyle("display"),
  body: textStyle("body"),
  name: textStyle("cardTitle"),
  caption: textStyle("caption"),
  chip: {
    ...textStyle("caption"),
    alignSelf: "flex-start",
    overflow: "hidden",
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  dot: { width: spacing.sm, height: spacing.sm, borderRadius: radii.pill },
  rowLabel: { ...textStyle("body"), flex: 1 },
  value: { ...textStyle("bodyStrong"), fontVariant: ["tabular-nums"] },
  link: { minHeight: touchMin, justifyContent: "center" },
  linkText: { ...textStyle("caption"), textDecorationLine: "underline" },
});
