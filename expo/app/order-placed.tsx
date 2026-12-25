import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { Display } from "@/components/app/Display";
import { Button } from "@/components/ui/Button";
import { useCatalog } from "@/lib/catalog";
import { plural, rupees } from "@/lib/format";
import { getLastOrder } from "@/lib/last-order";
import { readable } from "@/lib/layout";
import { hairline, space, useThemeColors } from "@/lib/theme";

/** The ending: one order, and when each restaurant in it arrives. */
export default function OrderPlacedScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { restaurant } = useCatalog();
  const order = getLastOrder();
  const kitchens = order ? [...new Set(order.items.map((item) => item.restaurantId))] : [];

  return (
    <View style={{ flex: 1, backgroundColor: c.royal }}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[
          readable,
          { paddingTop: insets.top + space.pause, paddingBottom: insets.bottom + space.group, paddingHorizontal: space.margin, flexGrow: 1 },
        ]}
      >
        <Display size={17} style={{ color: c.foil, letterSpacing: 2 }}>
          QUICKBITE
        </Display>
        <Display size={34} style={{ color: c.onRoyal, marginTop: space.item }}>
          Your feast is on its way
        </Display>
        {order ? (
          <Text style={{ fontSize: 15, lineHeight: 20, color: c.onRoyalMuted, marginTop: space.stack }}>
            One order, {plural(kitchens.length, "restaurant")}. {rupees(order.total)} to pay on delivery.
          </Text>
        ) : null}

        <View style={{ marginTop: space.group }}>
          {kitchens.map((id, index) => {
            const items = order?.items.filter((item) => item.restaurantId === id) ?? [];
            return (
              <View key={id}>
                {index > 0 ? <View style={{ height: hairline, backgroundColor: c.onRoyalMuted, opacity: 0.4 }} /> : null}
                <View style={{ paddingVertical: space.inset, gap: space.inline }}>
                  <View style={{ flexDirection: "row", alignItems: "baseline", gap: space.item }}>
                    <Display size={20} numberOfLines={1} style={{ flex: 1, color: c.onRoyal }}>
                      {items[0]?.restaurantName}
                    </Display>
                    <Text style={{ fontSize: 15, color: c.foil }}>{restaurant(id)?.etaMinutes ?? "–"} min</Text>
                  </View>
                  <Text style={{ fontSize: 15, lineHeight: 20, color: c.onRoyalMuted }}>
                    {items.map((item) => `${item.quantity} × ${item.name}`).join(", ")}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ flex: 1, minHeight: space.group }} />
        <View style={{ gap: space.item }}>
          <Button className="bg-[#f0c860] active:bg-[#e2b857]" onPress={() => router.dismissTo("/orders")}>
            See my orders
          </Button>
          <Button variant="ghost" onPress={() => router.dismissTo("/")}>
            Back to restaurants
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}
