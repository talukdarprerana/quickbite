import { View, type ViewStyle } from "react-native";

import { radius } from "@/lib/theme";

/** A block in the shape of content that is still loading. */
export function Skeleton({ style }: { style?: ViewStyle }) {
  return <View className="bg-muted" style={[{ borderRadius: radius.control }, style]} />;
}
