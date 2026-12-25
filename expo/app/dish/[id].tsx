import { Image } from "expo-image";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { FlatList, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AddControl } from "@/components/app/AddControl";
import { CartBar, useCartBarClearance } from "@/components/app/CartBar";
import { Display } from "@/components/app/Display";
import { DishPhoto } from "@/components/app/Photo";
import { Problem } from "@/components/app/Problem";
import { Skeleton } from "@/components/app/Skeleton";
import { StarRow } from "@/components/app/Stars";
import { VegMark } from "@/components/app/VegMark";
import { Button } from "@/components/ui/Button";
import { listDishReviews, type ListDishReviewsOutput } from "@/lib/api.gen";
import { useCatalog } from "@/lib/catalog";
import { daysAgo, plural, rupees } from "@/lib/format";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";

type Review = ListDishReviewsOutput["reviews"][number];
const REFRESH_MS = 8000;

export default function DishScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { dish: findDish, restaurant, status, refresh } = useCatalog();
  const clearance = useCartBarClearance();
  const dish = findDish(id);
  const [data, setData] = useState<ListDishReviewsOutput | null>(null);
  const [failed, setFailed] = useState(false);
  const [viewing, setViewing] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await listDishReviews({ dishId: id }));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [id]);

  // New reviews from other customers show up while the screen is open.
  useFocusEffect(
    useCallback(() => {
      void load();
      const timer = setInterval(() => void load(), REFRESH_MS);
      return () => clearInterval(timer);
    }, [load]),
  );

  if (!dish) {
    return (
      <View className="flex-1 bg-background">
        {status === "loading" ? null : <Problem message="This dish could not be loaded." onRetry={() => void refresh()} />}
      </View>
    );
  }
  const place = restaurant(dish.restaurantId);
  const summary = data?.summary;
  const photos = (data?.reviews ?? []).flatMap((review) => review.photoUrls);
  const most = Math.max(1, ...(summary?.histogram ?? [1]));

  const header = (
    <View>
      <DishPhoto dishId={dish.id} priority="high" label={dish.name} style={{ width: "100%", aspectRatio: 1.25 }} />
      <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.inset }]}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.stack }}>
          <VegMark veg={dish.isVeg} />
          <Text style={{ fontSize: 13, color: c.mutedForeground }}>{place?.name}</Text>
        </View>
        <Display size={28} style={{ marginTop: space.stack }}>
          {dish.name}
        </Display>
        <Text style={{ fontSize: 15, lineHeight: 22, color: c.mutedForeground, marginTop: space.stack }}>
          {dish.description}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: space.inset }}>
          <Display size={28}>{rupees(dish.price)}</Display>
          <AddControl dishId={dish.id} name={dish.name} width={120} />
        </View>

        <Display size={22} style={{ marginTop: space.group }}>
          Ratings and reviews
        </Display>
        {summary ? (
          <View style={{ flexDirection: "row", gap: space.margin, alignItems: "center", marginTop: space.item }}>
            <View style={{ alignItems: "center", gap: space.inline, minWidth: 88 }}>
              <Display size={48} style={{ fontVariant: ["tabular-nums"] }}>
                {summary.average === null ? "–" : summary.average.toFixed(1)}
              </Display>
              <StarRow value={summary.average ?? 0} />
              <Text style={{ fontSize: 13, color: c.mutedForeground }}>{plural(summary.count, "rating")}</Text>
            </View>
            <View style={{ flex: 1, gap: space.inline }}>
              {[5, 4, 3, 2, 1].map((stars) => {
                const n = summary.histogram[stars - 1] ?? 0;
                return (
                  <View
                    key={stars}
                    accessible
                    accessibilityLabel={`${stars} stars: ${n}`}
                    style={{ flexDirection: "row", alignItems: "center", gap: space.stack }}
                  >
                    <Text style={{ width: 10, fontSize: 13, color: c.mutedForeground, fontVariant: ["tabular-nums"] }}>
                      {stars}
                    </Text>
                    <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: c.muted, overflow: "hidden" }}>
                      <View style={{ width: `${(n / most) * 100}%`, height: 8, borderRadius: 4, backgroundColor: c.gold }} />
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        ) : failed ? null : (
          <Skeleton style={{ height: 96, marginTop: space.item }} />
        )}

        <Button
          variant="tinted"
          className="mt-inset"
          onPress={() => router.push({ pathname: "/review/[dishId]", params: { dishId: dish.id } })}
        >
          Rate and review this dish
        </Button>
      </View>

      {photos.length > 0 ? (
        <View style={{ marginTop: space.group }}>
          <View style={[readable, { paddingHorizontal: space.margin, marginBottom: space.item }]}>
            <Text style={{ fontSize: 17, fontWeight: "600", color: c.foreground }}>Customer photos</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}>
            {photos.map((url) => (
              <ReviewPhoto key={url} url={url} size={112} onPress={() => setViewing(url)} />
            ))}
          </ScrollView>
        </View>
      ) : null}
      <View style={{ height: space.inset }} />
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={data?.reviews ?? []}
        keyExtractor={(review) => review.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: clearance }}
        ListHeaderComponent={header}
        ListEmptyComponent={
          failed && !data ? (
            <Problem message="Reviews could not be loaded." onRetry={() => void load()} />
          ) : data ? (
            <Text className="px-margin py-inset text-center text-muted-foreground">
              No reviews yet. Be the first to rate this dish.
            </Text>
          ) : undefined
        }
        ItemSeparatorComponent={() => (
          <View style={[readable, { paddingHorizontal: space.margin }]}>
            <View style={{ height: hairline, backgroundColor: c.border }} />
          </View>
        )}
        renderItem={({ item }) => <ReviewRow review={item} onPhoto={setViewing} />}
      />
      <CartBar />

      <Modal visible={viewing !== null} transparent animationType="fade" onRequestClose={() => setViewing(null)}>
        <View style={{ flex: 1, backgroundColor: "rgba(10,5,20,0.94)", justifyContent: "center" }}>
          {viewing ? (
            <Image source={{ uri: viewing }} contentFit="contain" accessibilityLabel="Customer photo" style={{ width: "100%", height: "80%" }} />
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close photo"
            onPress={() => setViewing(null)}
            className="active:opacity-60"
            style={{ position: "absolute", top: insets.top + space.stack, right: space.inset, width: 44, height: 44, alignItems: "center", justifyContent: "center" }}
          >
            <SymbolView {...symbolProps("xmark")} size={24} tintColor={c.onRoyal} style={{ width: 24, height: 24 }} />
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

function ReviewPhoto({ url, size, onPress }: { url: string; size: number; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="imagebutton" accessibilityLabel="Customer photo, opens larger" onPress={onPress} className="active:opacity-80">
      <Image
        source={{ uri: url }}
        contentFit="cover"
        transition={200}
        className="bg-muted"
        style={{ width: size, height: size, borderRadius: radius.control }}
      />
    </Pressable>
  );
}

function ReviewRow({ review, onPhoto }: { review: Review; onPhoto: (url: string) => void }) {
  const c = useThemeColors();
  return (
    <View style={[readable, { paddingHorizontal: space.margin, paddingVertical: space.inset, gap: space.stack }]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.item }}>
        <View
          style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.secondary, alignItems: "center", justifyContent: "center" }}
        >
          <Text style={{ fontSize: 15, fontWeight: "600", color: c.primary }}>{review.authorName.slice(0, 1).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: "600", color: c.foreground }}>
            {review.authorName}
          </Text>
          <Text style={{ fontSize: 13, color: c.mutedForeground }}>
            {daysAgo(review.createdAt)}
            {review.isSample ? " · Example review" : ""}
          </Text>
        </View>
        <StarRow value={review.rating} />
      </View>
      {review.body ? <Text style={{ fontSize: 15, lineHeight: 22, color: c.foreground }}>{review.body}</Text> : null}
      {review.photoUrls.length > 0 ? (
        <View style={{ flexDirection: "row", gap: space.stack }}>
          {review.photoUrls.map((url) => (
            <ReviewPhoto key={url} url={url} size={88} onPress={() => onPhoto(url)} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
