import { Pressable, Text, View } from "react-native";

import { useCart } from "@/lib/cart";
import { tick } from "@/lib/haptics";
import { radius, useThemeColors } from "@/lib/theme";

/** "Add" until the dish is in the cart, then a count with minus and plus. Works the same from any restaurant. */
export function AddControl({ dishId, name, width = 104 }: { dishId: string; name: string; width?: number }) {
  const c = useThemeColors();
  const { quantityOf, setQuantity } = useCart();
  const quantity = quantityOf(dishId);
  const set = (next: number) => {
    tick();
    setQuantity(dishId, next);
  };

  if (quantity === 0) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Add ${name} to cart`}
        onPress={() => set(1)}
        className="active:opacity-70"
        style={{
          width,
          minHeight: 44,
          borderRadius: radius.control,
          backgroundColor: c.card,
          borderWidth: 1,
          borderColor: c.primary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ fontSize: 15, fontWeight: "700", color: c.primary, letterSpacing: 0.4 }}>ADD</Text>
      </Pressable>
    );
  }
  return (
    <View
      style={{
        width,
        minHeight: 44,
        borderRadius: radius.control,
        backgroundColor: c.primary,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove one ${name}`}
        onPress={() => set(quantity - 1)}
        className="active:opacity-60"
        style={{ flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center" }}
      >
        <Text style={{ fontSize: 20, fontWeight: "600", color: c.primaryForeground }}>−</Text>
      </Pressable>
      <Text
        accessibilityLabel={`${quantity} in cart`}
        style={{ fontSize: 15, fontWeight: "700", color: c.primaryForeground, fontVariant: ["tabular-nums"] }}
      >
        {quantity}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Add one more ${name}`}
        onPress={() => set(quantity + 1)}
        className="active:opacity-60"
        style={{ flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center" }}
      >
        <Text style={{ fontSize: 20, fontWeight: "600", color: c.primaryForeground }}>+</Text>
      </Pressable>
    </View>
  );
}
