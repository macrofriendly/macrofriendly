// Semantic colors from tokens.json. Components use these, never raw hex.
// shortcut: values are copied by hand from tokens.json, so edit both together; add a generator if tokens change often.

const light = {
  background: "#F6F7F2",
  surface: "#FFFFFF",
  surfaceAlt: "#EAEFE4",
  text: "#171C14",
  textMuted: "#5B6356",
  border: "#E0E5DA",
  primary: "#507A27",
  onPrimary: "#FFFFFF",
  primaryContainer: "#E2F1D6",
  onPrimaryContainer: "#2B4A06",
  secondary: "#2E5B72",
  onSecondary: "#FFFFFF",
  onSecondaryMuted: "#CDE7F6",
  secondaryTrack: "#1D4558",
  accent: "#9BEAD2",
  onAccent: "#003126",
  error: "#B42318",
  categoryTileInk: "#3A2E28",
};

export type ThemeColors = typeof light;
export type ColorName = keyof ThemeColors;

// Annotated with ThemeColors so a missing or misspelled key fails typecheck.
const dark: ThemeColors = {
  background: "#0F130E",
  surface: "#1A1F17",
  surfaceAlt: "#252C21",
  text: "#EEF2EA",
  textMuted: "#A6AEA0",
  border: "#2C3527",
  primary: "#A5CC86",
  onPrimary: "#1A3002",
  primaryContainer: "#2B4A06",
  onPrimaryContainer: "#E2F1D6",
  secondary: "#173B4C",
  onSecondary: "#F0F8FD",
  onSecondaryMuted: "#B6DEF4",
  secondaryTrack: "#0A2D3D",
  accent: "#77D2B8",
  onAccent: "#003126",
  error: "#FF8A80",
  categoryTileInk: "#3A2E28",
};

export type ColorScheme = "light" | "dark";

export const colors: Record<ColorScheme, ThemeColors> = { light, dark };
