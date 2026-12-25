import { router, useLocalSearchParams } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";

import { AddControl } from "@/components/app/AddControl";
import { CartBar, useCartBarClearance } from "@/components/app/CartBar";
import { Display } from "@/components/app/Display";
import { DishPhoto } from "@/components/app/Photo";
import { Problem } from "@/components/app/Problem";
import { RatingBadge } from "@/components/app/Stars";
import { VegMark } from "@/components/app/VegMark";
import { type Dish, useCatalog } from "@/lib/catalog";
import { plural, rupees } from "@/lib/format";
import { readable } from "@/lib/layout";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";

export default function RestaurantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useThemeColors();
  const { restaurant, status, refresh } = useCatalog();
  const clearance = useCartBarClearance();
  const place = restaurant(id);

  if (!place) {
    return (
      <View className="flex-1 bg-background">
        {status === "loading" ? null : (
          <Problem message="This restaurant could not be loaded." onRetry={() => void refresh()} />
        )}
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={place.dishes}
        keyExtractor={(dish) => dish.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: clearance }}
        ListHeaderComponent={
          <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: space.inset }]}>
            <Display size={28}>{place.name}</Display>
            <Text style={{ fontSize: 15, color: c.mutedForeground, marginTop: space.inline }}>{place.cuisine}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: space.inset, marginTop: space.item }}>
              <RatingBadge average={place.ratingAverage} count={place.reviewCount} />
              <Text style={{ fontSize: 15, color: c.foreground }}>{place.etaMinutes} min</Text>
              <Text style={{ fontSize: 15, color: c.foreground }}>{rupees(place.deliveryFee)} delivery</Text>
            </View>
          </View>
        }
        ItemSeparatorComponent={() => (
          <View style={[readable, { paddingHorizontal: space.margin }]}>
            <View style={{ height: hairline, backgroundColor: c.border }} />
          </View>
        )}
        renderItem={({ item }) => <DishRow dish={item} />}
      />
      <CartBar />
    </View>
  );
}

function DishRow({ dish }: { dish: Dish }) {
  const c = useThemeColors();
  return (
    <View style={[readable, { flexDirection: "row", gap: space.inset, paddingHorizontal: space.margin, paddingVertical: space.inset }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${dish.name}, ${rupees(dish.price)}. See reviews`}
        onPress={() => router.push({ pathname: "/dish/[id]", params: { id: dish.id } })}
        className="active:opacity-70"
        style={{ flex: 1, gap: space.inline }}
      >
        <VegMark veg={dish.isVeg} />
        <Text style={{ fontSize: 17, fontWeight: "600", color: c.foreground }}>{dish.name}</Text>
        <Display size={17}>{rupees(dish.price)}</Display>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.stack }}>
          <RatingBadge average={dish.ratingAverage} />
          {dish.reviewCount > 0 ? (
            <Text style={{ fontSize: 13, color: c.primary }}>{plural(dish.reviewCount, "review")}</Text>
          ) : null}
        </View>
        <Text numberOfLines={2} style={{ fontSize: 13, lineHeight: 18, color: c.mutedForeground }}>
          {dish.description}
        </Text>
      </Pressable>
      <View style={{ gap: space.stack, alignItems: "center" }}>
        <Pressable
          accessibilityRole="imagebutton"
          accessibilityLabel={`Photo of ${dish.name}`}
          onPress={() => router.push({ pathname: "/dish/[id]", params: { id: dish.id } })}
          className="active:opacity-80"
        >
          <DishPhoto dishId={dish.id} radius={radius.card} style={{ width: 112, height: 112 }} />
        </Pressable>
        <AddControl dishId={dish.id} name={dish.name} width={112} />
      </View>
    </View>
  );
}
