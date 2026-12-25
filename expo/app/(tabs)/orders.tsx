import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";

import { Display } from "@/components/app/Display";
import { DishPhoto } from "@/components/app/Photo";
import { Problem } from "@/components/app/Problem";
import { Skeleton } from "@/components/app/Skeleton";
import { EmptyState } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { listMyOrders, type ListMyOrdersOutput } from "@/lib/api.gen";
import { signInMessage } from "@/lib/auth-messages";
import { dateTime, plural, rupees } from "@/lib/format";
import { readable } from "@/lib/layout";
import { signIn, useLovableSession } from "@/lib/lovable-auth-phone";
import { useTabInsets } from "@/lib/screen";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";

type Order = ListMyOrdersOutput["orders"][number];

export default function OrdersScreen() {
  const c = useThemeColors();
  const pad = useTabInsets();
  const session = useLovableSession();
  const signedIn = session.status === "signedIn";
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setOrders((await listMyOrders()).orders);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (signedIn) void load();
      else setOrders(null);
    }, [signedIn, load]),
  );

  const title = (
    <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: space.stack }]}>
      <Display size={34}>Orders</Display>
    </View>
  );

  if (!signedIn) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: pad.top, paddingBottom: pad.bottom }}>
        {title}
        {session.status === "signedOut" ? (
          <View style={[readable, { paddingHorizontal: space.margin, gap: space.item, marginTop: space.inset }]}>
            <Text style={{ fontSize: 17, lineHeight: 22, color: c.foreground }}>
              Sign in to see your orders and rate the dishes you had.
            </Text>
            <Button onPress={() => signIn().catch((caught: unknown) => setError(signInMessage(caught)))}>Sign in</Button>
            {error ? <Text className="text-destructive">{error}</Text> : null}
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <FlatList
      className="flex-1 bg-background"
      data={orders ?? []}
      keyExtractor={(order) => order.id}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingTop: pad.top, paddingBottom: pad.bottom + space.inset, flexGrow: 1 }}
      ListHeaderComponent={title}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          tintColor={c.primary}
          onRefresh={() => {
            setRefreshing(true);
            void load().finally(() => setRefreshing(false));
          }}
        />
      }
      ListEmptyComponent={
        failed && !orders ? (
          <Problem message="Your orders could not be loaded." onRetry={() => void load()} />
        ) : orders ? (
          <EmptyState
            title="No orders yet"
            description="Your orders appear here once you place one."
            action={{ label: "Browse restaurants", onPress: () => router.navigate("/") }}
          />
        ) : (
          <View style={{ padding: space.margin, gap: space.inset }}>
            <Skeleton style={{ height: 96 }} />
            <Skeleton style={{ height: 96 }} />
          </View>
        )
      }
      ItemSeparatorComponent={() => <View style={{ height: space.group }} />}
      renderItem={({ item }) => <OrderBlock order={item} />}
    />
  );
}

function OrderBlock({ order }: { order: Order }) {
  const c = useThemeColors();
  const kitchens = [...new Set(order.items.map((item) => item.restaurantId))];
  return (
    <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.item }]}>
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: space.item }}>
        <Text style={{ flex: 1, fontSize: 15, fontWeight: "600", color: c.foreground }}>{dateTime(order.createdAt)}</Text>
        <Display size={20} style={{ fontVariant: ["tabular-nums"] }}>
          {rupees(order.total)}
        </Display>
      </View>
      <Text style={{ fontSize: 13, color: c.mutedForeground, marginBottom: space.stack }}>
        Order placed, from {plural(kitchens.length, "restaurant")}
      </Text>
      {order.items.map((item, index) => (
        <View key={item.dishId}>
          {index > 0 ? <View style={{ height: hairline, backgroundColor: c.border, marginLeft: 48 + space.item }} /> : null}
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.item, paddingVertical: space.stack }}>
            <DishPhoto dishId={item.dishId} radius={radius.control} style={{ width: 48, height: 48 }} />
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={{ fontSize: 15, color: c.foreground }}>
                {item.quantity} × {item.name}
              </Text>
              <Text numberOfLines={1} style={{ fontSize: 13, color: c.mutedForeground }}>
                {item.restaurantName}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Rate ${item.name}`}
              onPress={() => router.push({ pathname: "/review/[dishId]", params: { dishId: item.dishId } })}
              className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control px-inset active:bg-secondary"
            >
              <Text style={{ fontSize: 15, fontWeight: "600", color: c.primary }}>Rate</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  );
}
