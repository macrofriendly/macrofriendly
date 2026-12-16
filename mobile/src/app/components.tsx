import { useState } from "react";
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
  const [ean, setEan] = useState("");
  const [presses, setPresses] = useState(0);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.text }]}>Componenti</Text>

        <Text style={[styles.section, { color: theme.textMuted }]}>Bottoni · tocchi: {presses}</Text>
        <Button label="Aggiungi" onPress={() => setPresses((n) => n + 1)} />
        <Button label="Annulla" variant="secondary" onPress={() => setPresses((n) => n + 1)} />
        <Button label="Disattivato" disabled onPress={() => setPresses((n) => n + 1)} />

        <Text style={[styles.section, { color: theme.textMuted }]}>Campi di testo</Text>
        <TextField label="Codice EAN" placeholder="8001234567890" keyboardType="number-pad" value={ean} onChangeText={setEan} />
        <TextField label="Nome" value="" error="Il nome è obbligatorio." />

        <Text style={[styles.section, { color: theme.textMuted }]}>Card</Text>
        <Card>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Yogurt greco</Text>
          <Text style={[styles.body, { color: theme.textMuted }]}>Rimasti 3 vasetti</Text>
        </Card>

        <Text style={[styles.section, { color: theme.textMuted }]}>Elementi di lista</Text>
        <View style={styles.list}>
          <ListItem title="Spaghetti n.5" subtitle="Pasta" trailing="320 g" onPress={() => {}} />
          <ListItem title="Latte intero" subtitle="Latticini" trailing="2 pezzi" />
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
