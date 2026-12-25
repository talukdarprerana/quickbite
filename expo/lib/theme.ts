import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
// QuickBite's idea: a royal banquet delivered — purple velvet, brass and gold-foil lettering, one cart for many kitchens.
export const palette = {
  light: {
    background: "#fbfafd",
    foreground: "#1c1230",
    card: "#ffffff",
    cardForeground: "#1c1230",
    primary: "#4a1e8c",
    primaryForeground: "#ffffff",
    secondary: "#efebf6",
    secondaryForeground: "#1c1230",
    muted: "#efebf6",
    mutedForeground: "#675e78",
    destructive: "#c2182b",
    destructiveForeground: "#ffffff",
    border: "#e7e2ef",
    input: "#efebf6",
    gold: "#a8770a",
    royal: "#3b1575",
    onRoyal: "#fff6dc",
    onRoyalMuted: "#cdbceb",
    foil: "#f0c860",
    veg: "#1e8e3e",
    nonVeg: "#b3261e",
  },
  dark: {
    background: "#130a22",
    foreground: "#f6f1ff",
    card: "#1f1334",
    cardForeground: "#f6f1ff",
    primary: "#e2b857",
    primaryForeground: "#1d1030",
    secondary: "#2a1c45",
    secondaryForeground: "#f6f1ff",
    muted: "#2a1c45",
    mutedForeground: "#a99fbf",
    destructive: "#ff6b6b",
    destructiveForeground: "#1d1030",
    border: "#33244f",
    input: "#2a1c45",
    gold: "#e2b857",
    royal: "#2b1657",
    onRoyal: "#fff1cc",
    onRoyalMuted: "#b9a8da",
    foil: "#f0c860",
    veg: "#5bd17a",
    nonVeg: "#ff8a80",
  },
} as const;

// Display face (names, prices, titles): Marcellus, loaded in app/_layout.tsx.
export const fonts = { display: "Marcellus_400Regular" } as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
