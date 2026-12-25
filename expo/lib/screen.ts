import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

/**
 * Padding for the scroll content of a tab's root screen. The iPhone tab bar insets content itself, Android's leaves
 * the top to the screen, and Quick view's floating bar needs room beneath the last row. `fullBleed` is for a tab
 * that turned the automatic insets off so its art can run under the status bar.
 */
export function useTabInsets(fullBleed = false): { top: number; bottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "web") return { top: insets.top, bottom: clearance };
  if (fullBleed) return { top: insets.top, bottom: Platform.OS === "ios" ? insets.bottom + 72 : 0 };
  if (Platform.OS === "ios") return { top: 0, bottom: 0 };
  return { top: insets.top, bottom: 0 };
}
