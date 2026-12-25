import { View } from "react-native";

import { useThemeColors } from "@/lib/theme";

/** India's food mark: a green dot in a square for vegetarian, a red one for non-vegetarian. */
export function VegMark({ veg, size = 14 }: { veg: boolean; size?: number }) {
  const c = useThemeColors();
  const color = veg ? c.veg : c.nonVeg;
  return (
    <View
      accessible
      accessibilityLabel={veg ? "Vegetarian" : "Non-vegetarian"}
      style={{
        width: size,
        height: size,
        borderRadius: 3,
        borderWidth: 1.5,
        borderColor: color,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View style={{ width: size * 0.43, height: size * 0.43, borderRadius: size, backgroundColor: color }} />
    </View>
  );
}
