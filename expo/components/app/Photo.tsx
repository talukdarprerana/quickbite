import { Image, type ImageProps } from "expo-image";
import { View, type ViewStyle } from "react-native";

import { dishImage } from "@/lib/images";
import { hairline, useAppColorScheme } from "@/lib/theme";

/** A dish's photograph, with the faint edge that keeps it from bleeding into the ground. */
export function DishPhoto({
  dishId,
  style,
  radius: corner = 0,
  priority,
  label,
}: {
  dishId: string;
  style?: ViewStyle;
  radius?: number;
  priority?: ImageProps["priority"];
  label?: string;
}) {
  const dark = useAppColorScheme() === "dark";
  return (
    <View
      className="bg-muted"
      style={[
        {
          borderRadius: corner,
          overflow: "hidden",
          borderWidth: corner > 0 ? hairline : 0,
          borderColor: dark ? "rgba(255,255,255,0.10)" : "rgba(28,18,48,0.10)",
        },
        style,
      ]}
    >
      <Image
        source={dishImage(dishId)}
        contentFit="cover"
        transition={200}
        priority={priority}
        accessibilityLabel={label}
        style={{ width: "100%", height: "100%" }}
      />
    </View>
  );
}
