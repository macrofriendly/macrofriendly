import type { ColorScheme } from "./colors";

// Fixed macro colors (tokens.json macro-*). Reserved for carbs, protein and fat only.
// `bar` is for bars and indicators, `text` for gram values written in color.

export type Macro = "carbs" | "protein" | "fat";

export interface MacroColor {
  bar: string;
  text: string;
}

export const macroColors: Record<ColorScheme, Record<Macro, MacroColor>> = {
  light: {
    carbs: { bar: "#E03C31", text: "#C02B23" },
    protein: { bar: "#EC5FA4", text: "#B13375" },
    fat: { bar: "#F5A524", text: "#92600A" },
  },
  dark: {
    carbs: { bar: "#FD6E5E", text: "#FFA194" },
    protein: { bar: "#ED71AB", text: "#FD9AC5" },
    fat: { bar: "#EEB05D", text: "#EEB05D" },
  },
};
