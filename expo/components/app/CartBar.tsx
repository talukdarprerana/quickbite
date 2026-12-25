import { router } from "expo-router";
import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useCart } from "@/lib/cart";
import { plural, rupees } from "@/lib/format";
import { fonts, radius, space, useAppColorScheme, useThemeColors } from "@/lib/theme";
import { useToastClearance } from "@/lib/toast-clearance";

export const CART_BAR_HEIGHT = 60;

/** Room a screen's scroll content keeps beneath its last row so the cart bar never covers it. */
export function useCartBarClearance(): number {
  const insets = useSafeAreaInsets();
  const { bill } = useCart();
  return (bill.itemCount > 0 ? CART_BAR_HEIGHT + space.inset : 0) + insets.bottom + space.inset;
}

/** The cart, always one tap away while browsing a menu, and always saying how many restaurants are in it. */
export function CartBar() {
  const c = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const insets = useSafeAreaInsets();
  const { bill } = useCart();
  const shown = bill.itemCount > 0;
  useToastClearance(shown ? CART_BAR_HEIGHT + space.inset : 0);
  if (!shown) return null;
  const kitchens = bill.groups.length;
  return (
    <View
      pointerEvents="box-none"
      style={{ position: "absolute", left: 0, right: 0, bottom: 0, paddingBottom: insets.bottom + space.inset }}
    >
      <View
        pointerEvents="none"
        style={{ position: "absolute", left: 0, right: 0, top: -24, bottom: 0, backgroundColor: c.background, opacity: 0.92 }}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View cart: ${plural(bill.itemCount, "item")} from ${plural(kitchens, "restaurant")}, ${rupees(bill.total)}`}
        onPress={() => router.navigate("/cart")}
        className="active:opacity-90"
        style={[
          {
            marginHorizontal: space.margin,
            minHeight: CART_BAR_HEIGHT,
            borderRadius: radius.card,
            backgroundColor: c.royal,
            paddingHorizontal: space.margin,
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1,
            borderColor: dark ? "rgba(255,255,255,0.10)" : "rgba(28,18,48,0.08)",
          },
          Platform.OS === "android"
            ? { elevation: 6 }
            : { shadowColor: "#1c1230", shadowOpacity: dark ? 0 : 0.22, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 15, fontWeight: "600", color: c.onRoyal }}>
            {plural(bill.itemCount, "item")} from {plural(kitchens, "restaurant")}
          </Text>
          <Text style={{ fontSize: 13, color: c.onRoyalMuted }}>View cart</Text>
        </View>
        <Text style={{ fontFamily: fonts.display, fontSize: 22, lineHeight: 28, color: c.foil }}>{rupees(bill.total)}</Text>
      </Pressable>
    </View>
  );
}
