import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Display } from "@/components/app/Display";
import { readable } from "@/lib/layout";
import { space, useThemeColors } from "@/lib/theme";

const SECTIONS = [
  ["What QuickBite keeps", "When you sign in, QuickBite keeps your account's name and email address. When you place an order, it keeps the dishes, the amounts and the time. When you post a review, it keeps your star rating, your words, the name you chose to show and any photos you attached."],
  ["What other people can see", "Reviews are public: your rating, your review text, the name you entered and your review photos are shown to everyone who opens that dish. Your orders and your email address are only visible to you."],
  ["On this phone", "Your cart is saved on this phone so it is still there when you come back. QuickBite opens your photo library only when you tap Add on a review, and only reads the photos you pick."],
  ["Deleting your account", "Open Account, then Manage or delete account. Deleting your account removes your sign-in. Reviews and orders you already made are not removed automatically."],
] as const;

export default function PrivacyScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.group }]}
    >
      {SECTIONS.map(([title, body]) => (
        <View key={title} style={{ gap: space.stack }}>
          <Display size={22}>{title}</Display>
          <Text style={{ fontSize: 17, lineHeight: 24, color: c.foreground }}>{body}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
