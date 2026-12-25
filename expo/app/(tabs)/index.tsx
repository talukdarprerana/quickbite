import { router, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";

import { AddControl } from "@/components/app/AddControl";
import { Display } from "@/components/app/Display";
import { DishPhoto } from "@/components/app/Photo";
import { Problem } from "@/components/app/Problem";
import { Skeleton } from "@/components/app/Skeleton";
import { RatingBadge } from "@/components/app/Stars";
import { VegMark } from "@/components/app/VegMark";
import { Shelf } from "@/components/ui/Shelf";
import { type Dish, type Restaurant, useCatalog } from "@/lib/catalog";
import { rupees } from "@/lib/format";
import { readable } from "@/lib/layout";
import { useTabInsets } from "@/lib/screen";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";

const SHELF_WIDTH = 164;

export default function RestaurantsScreen() {
  const c = useThemeColors();
  const pad = useTabInsets(true);
  const focused = useIsFocused();
  const { status, restaurants, refresh, restaurant } = useCatalog();
  const [refreshing, setRefreshing] = useState(false);

  const popular: Dish[] = restaurants
    .flatMap((r) => r.dishes)
    .sort((a, b) => b.reviewCount - a.reviewCount || (b.ratingAverage ?? 0) - (a.ratingAverage ?? 0))
    .slice(0, 6);

  const header = (
    <View>
      <View style={{ backgroundColor: c.royal, paddingTop: pad.top + space.inset, paddingBottom: space.group }}>
        <View style={[readable, { paddingHorizontal: space.margin }]}>
          <Display size={17} style={{ color: c.foil, letterSpacing: 2 }}>
            QUICKBITE
          </Display>
          <Display size={34} style={{ color: c.onRoyal, marginTop: space.item }}>
            A feast from every kitchen
          </Display>
          <Text style={{ fontSize: 15, lineHeight: 20, color: c.onRoyalMuted, marginTop: space.stack }}>
            Add dishes from different restaurants to one cart.
          </Text>
        </View>
      </View>

      {status === "ready" ? (
        <View style={{ marginTop: space.group }}>
          <View style={[readable, { paddingHorizontal: space.margin, marginBottom: space.item }]}>
            <Display size={22}>Most loved dishes</Display>
          </View>
          <Shelf
            data={popular}
            keyExtractor={(dish) => dish.id}
            itemWidth={SHELF_WIDTH}
            accessibilityLabel="Most loved dishes"
            renderItem={(dish) => (
              <View style={{ width: SHELF_WIDTH, gap: space.stack }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${dish.name} from ${restaurant(dish.restaurantId)?.name ?? ""}`}
                  onPress={() => router.push({ pathname: "/dish/[id]", params: { id: dish.id } })}
                  className="active:opacity-80"
                  style={{ gap: space.stack }}
                >
                  <DishPhoto dishId={dish.id} radius={radius.card} style={{ width: SHELF_WIDTH, height: SHELF_WIDTH }} />
                  <View>
                    <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: "600", color: c.foreground }}>
                      {dish.name}
                    </Text>
                    <Text numberOfLines={1} style={{ fontSize: 13, color: c.mutedForeground }}>
                      {restaurant(dish.restaurantId)?.name}
                    </Text>
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                    <Display size={17}>{rupees(dish.price)}</Display>
                    <RatingBadge average={dish.ratingAverage} />
                  </View>
                </Pressable>
                <AddControl dishId={dish.id} name={dish.name} width={SHELF_WIDTH} />
              </View>
            )}
          />
          <View style={[readable, { paddingHorizontal: space.margin, marginTop: space.group }]}>
            <Display size={22}>Restaurants</Display>
          </View>
        </View>
      ) : null}
    </View>
  );

  const empty =
    status === "error" ? (
      <Problem message="The menu could not be loaded." onRetry={() => void refresh()} />
    ) : (
      <View style={{ padding: space.margin, gap: space.inset }}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ flexDirection: "row", gap: space.item }}>
            <Skeleton style={{ width: 88, height: 88, borderRadius: radius.card }} />
            <View style={{ flex: 1, gap: space.stack, justifyContent: "center" }}>
              <Skeleton style={{ height: 20, width: "70%" }} />
              <Skeleton style={{ height: 14, width: "45%" }} />
            </View>
          </View>
        ))}
      </View>
    );

  return (
    <View className="flex-1 bg-background">
      {focused ? <StatusBar style="light" /> : null}
      <FlatList
        data={status === "ready" ? restaurants : []}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        contentContainerStyle={{ paddingBottom: pad.bottom + space.inset }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={c.foil}
            onRefresh={() => {
              setRefreshing(true);
              void refresh().finally(() => setRefreshing(false));
            }}
          />
        }
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => <RestaurantRow restaurant={item} />}
      />
    </View>
  );
}

function Separator() {
  const c = useThemeColors();
  return (
    <View style={[readable, { paddingLeft: space.margin + 88 + space.item, paddingRight: space.margin }]}>
      <View style={{ height: hairline, backgroundColor: c.border }} />
    </View>
  );
}

function RestaurantRow({ restaurant }: { restaurant: Restaurant }) {
  const c = useThemeColors();
  const first = restaurant.dishes[0];
  const allVeg = restaurant.dishes.every((d) => d.isVeg);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${restaurant.name}, ${restaurant.cuisine}`}
      onPress={() => router.push({ pathname: "/restaurant/[id]", params: { id: restaurant.id } })}
      className="active:bg-secondary"
    >
      <View
        style={[
          readable,
          { flexDirection: "row", gap: space.item, paddingHorizontal: space.margin, paddingVertical: space.item, alignItems: "center" },
        ]}
      >
        {first ? <DishPhoto dishId={first.id} radius={radius.card} style={{ width: 88, height: 88 }} /> : null}
        <View style={{ flex: 1, gap: space.inline }}>
          <Display size={20} numberOfLines={1}>
            {restaurant.name}
          </Display>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.stack }}>
            {allVeg ? <VegMark veg /> : null}
            <Text numberOfLines={1} style={{ flex: 1, fontSize: 15, color: c.mutedForeground }}>
              {restaurant.cuisine}
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.item }}>
            <RatingBadge average={restaurant.ratingAverage} />
            <Text style={{ fontSize: 13, color: c.mutedForeground }}>{restaurant.etaMinutes} min</Text>
            <Text style={{ fontSize: 13, color: c.mutedForeground }}>{rupees(restaurant.deliveryFee)} delivery</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
