// Text styles from tokens.json. Sizes are plain numbers (pt/dp), as React Native expects.
// Family names match tokens.json; textStyle() maps family + weight to the font loaded by useAppFonts().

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

// One loaded font file per family and weight: custom fonts ignore fontWeight on Android.
const loadedFont = {
  "Plus Jakarta Sans": { 700: "PlusJakartaSans_700Bold", 800: "PlusJakartaSans_800ExtraBold" },
  Inter: { 400: "Inter_400Regular", 500: "Inter_500Medium", 600: "Inter_600SemiBold" },
} as const;

export function textStyle(variant: TextVariant) {
  const { fontFamily: family, fontSize, lineHeight, fontWeight } = typography[variant];
  const fonts: Record<number, string> = loadedFont[family];
  return { fontFamily: fonts[fontWeight], fontSize, lineHeight };
}

// Self-check: every text variant must map to a loaded font (fails at startup in development).
if (__DEV__) {
  for (const variant of Object.keys(typography) as TextVariant[]) {
    if (!textStyle(variant).fontFamily) throw new Error(`No loaded font for text variant "${variant}"`);
  }
}
