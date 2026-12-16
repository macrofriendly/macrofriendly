// Text styles from tokens.json. Sizes are plain numbers (pt/dp), as React Native expects.
// shortcut: family names are the font names, not the @expo-google-fonts keys (e.g. "Inter_600SemiBold"); map them when fonts are loaded in the Expo app.

export const fontFamily = {
  display: "Plus Jakarta Sans",
  text: "Inter",
} as const;

export const typography = {
  display: { fontFamily: fontFamily.display, fontSize: 28, lineHeight: 34, fontWeight: 800 },
  title: { fontFamily: fontFamily.display, fontSize: 22, lineHeight: 28, fontWeight: 700 },
  number: { fontFamily: fontFamily.display, fontSize: 34, lineHeight: 40, fontWeight: 700 },
  cardTitle: { fontFamily: fontFamily.display, fontSize: 17, lineHeight: 22, fontWeight: 700 },
  subtitle: { fontFamily: fontFamily.text, fontSize: 17, lineHeight: 22, fontWeight: 600 },
  body: { fontFamily: fontFamily.text, fontSize: 15, lineHeight: 22, fontWeight: 400 },
  bodyStrong: { fontFamily: fontFamily.text, fontSize: 15, lineHeight: 22, fontWeight: 600 },
  caption: { fontFamily: fontFamily.text, fontSize: 13, lineHeight: 18, fontWeight: 500 },
  micro: { fontFamily: fontFamily.text, fontSize: 11, lineHeight: 14, fontWeight: 600 },
} as const;

export type TextVariant = keyof typeof typography;

// shortcut: drops fontFamily until the fonts are loaded (an unknown family errors on iOS); return the full style once @expo-google-fonts is set up.
export function textStyle(variant: TextVariant) {
  const { fontSize, lineHeight, fontWeight } = typography[variant];
  return { fontSize, lineHeight, fontWeight };
}
