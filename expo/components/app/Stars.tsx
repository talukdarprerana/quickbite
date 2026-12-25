import { SymbolView } from "expo-symbols";
import { Text, View } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** A compact rating: one gold star and the average, or "New" before the first review. */
export function RatingBadge({ average, count, onDark }: { average: number | null; count?: number; onDark?: boolean }) {
  const c = useThemeColors();
  const gold = onDark ? c.foil : c.gold;
  const ink = onDark ? c.onRoyal : c.foreground;
  if (average === null) {
    return <Text style={{ fontSize: 13, color: onDark ? c.onRoyalMuted : c.mutedForeground }}>New</Text>;
  }
  return (
    <View
      accessible
      accessibilityLabel={`Rated ${average.toFixed(1)} of 5${count ? ` from ${count} reviews` : ""}`}
      style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
    >
      <SymbolView {...symbolProps("star.fill")} size={14} tintColor={gold} style={{ width: 14, height: 14 }} />
      <Text style={{ fontSize: 15, fontWeight: "600", color: ink, fontVariant: ["tabular-nums"] }}>
        {average.toFixed(1)}
      </Text>
      {count ? (
        <Text style={{ fontSize: 13, color: onDark ? c.onRoyalMuted : c.mutedForeground }}>({count})</Text>
      ) : null}
    </View>
  );
}

/** Five stars, the first `value` filled. */
export function StarRow({ value, size = 14 }: { value: number; size?: number }) {
  const c = useThemeColors();
  return (
    <View accessible accessibilityLabel={`${value} of 5 stars`} style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <SymbolView
          key={n}
          {...symbolProps(n <= Math.round(value) ? "star.fill" : "star")}
          size={size}
          tintColor={n <= Math.round(value) ? c.gold : c.border}
          style={{ width: size, height: size }}
        />
      ))}
    </View>
  );
}
