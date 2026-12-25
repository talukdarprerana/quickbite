import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Display } from "@/components/app/Display";
import { DishPhoto } from "@/components/app/Photo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { RatingInput } from "@/components/ui/RatingInput";
import { useToast } from "@/components/ui/Toast";
import { createReview } from "@/lib/api.gen";
import { signInMessage } from "@/lib/auth-messages";
import { useCatalog } from "@/lib/catalog";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { signIn, useLovableSession } from "@/lib/lovable-auth-phone";
import { MAX_REVIEW_PHOTOS, type PickedPhoto, photoPickerAvailable, pickReviewPhotos, uploadReviewPhotos } from "@/lib/review-photos";
import { symbolProps } from "@/lib/symbols";
import { radius, space, useThemeColors } from "@/lib/theme";

const WORDS = ["Tap a star to rate", "Poor", "Below average", "Good", "Very good", "Excellent"];

export default function ReviewScreen() {
  const { dishId } = useLocalSearchParams<{ dishId: string }>();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const session = useLovableSession();
  const { dish: findDish, restaurant, refresh } = useCatalog();
  const dish = findDish(dishId);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signedInName = session.status === "signedIn" ? (session.user.name ?? session.user.email?.split("@")[0] ?? "") : "";
  useEffect(() => {
    if (signedInName) setName((current) => current || signedInName.slice(0, 40));
  }, [signedInName]);

  const startSignIn = () => {
    setError(null);
    // Called straight from the tap, so the sign-in window is allowed to open.
    signIn().catch((caught: unknown) => setError(signInMessage(caught)));
  };

  const addPhotos = async () => {
    try {
      const picked = await pickReviewPhotos(MAX_REVIEW_PHOTOS - photos.length);
      setPhotos((current) => [...current, ...picked].slice(0, MAX_REVIEW_PHOTOS));
    } catch {
      setError("Your photo library could not be opened.");
    }
  };

  const post = async () => {
    if (rating === 0) return setError("Choose a star rating first.");
    if (!name.trim()) return setError("Add the name to show with your review.");
    setBusy(true);
    setError(null);
    try {
      const photoPaths = await uploadReviewPhotos(photos);
      await createReview({ dishId, rating, body: body.trim(), authorName: name.trim(), photoPaths });
      success();
      void refresh();
      toast.show({ message: "Review posted" });
      router.back();
    } catch {
      setError("Your review could not be posted. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.group }]}
      >
        {dish ? (
          <View style={{ flexDirection: "row", gap: space.item, alignItems: "center" }}>
            <DishPhoto dishId={dish.id} radius={radius.control} style={{ width: 64, height: 64 }} />
            <View style={{ flex: 1 }}>
              <Display size={22}>{dish.name}</Display>
              <Text style={{ fontSize: 13, color: c.mutedForeground }}>{restaurant(dish.restaurantId)?.name}</Text>
            </View>
          </View>
        ) : null}

        {session.status === "loading" ? (
          <ActivityIndicator color={c.primary} />
        ) : session.status === "signedOut" ? (
          <View style={{ gap: space.item }}>
            <Text style={{ fontSize: 17, lineHeight: 22, color: c.foreground }}>
              Sign in to post your rating, so every review comes from a real customer.
            </Text>
            <Button onPress={startSignIn}>Sign in</Button>
            {error ? <Text className="text-destructive">{error}</Text> : null}
          </View>
        ) : (
          <>
            <View style={{ gap: space.stack, alignItems: "center" }}>
              <View style={{ alignSelf: "center" }}>
                <RatingInput value={rating} onChange={setRating} accessibilityLabel="Your rating" size={40} gap={10} tint={c.gold} />
              </View>
              <Text style={{ fontSize: 15, color: c.mutedForeground }}>{WORDS[rating]}</Text>
            </View>

            <View style={{ gap: space.stack }}>
              <Text style={{ fontSize: 15, fontWeight: "600", color: c.foreground }}>Your review</Text>
              <Input
                value={body}
                onChangeText={setBody}
                placeholder="How did it taste? How was the portion?"
                multiline
                maxLength={1000}
                textAlignVertical="top"
                accessibilityLabel="Your review"
                style={{ minHeight: 120 }}
              />
            </View>

            <View style={{ gap: space.stack }}>
              <Text style={{ fontSize: 15, fontWeight: "600", color: c.foreground }}>Photos</Text>
              <View style={{ flexDirection: "row", gap: space.item, flexWrap: "wrap" }}>
                {photos.map((photo, index) => (
                  <View key={photo.uri}>
                    <Image source={{ uri: photo.uri }} contentFit="cover" style={{ width: 88, height: 88, borderRadius: radius.control }} />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove photo ${index + 1}`}
                      onPress={() => setPhotos((current) => current.filter((p) => p.uri !== photo.uri))}
                      className="active:opacity-60"
                      style={{ position: "absolute", top: -10, right: -10, width: 44, height: 44, alignItems: "center", justifyContent: "center" }}
                    >
                      <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: c.foreground, alignItems: "center", justifyContent: "center" }}>
                        <SymbolView {...symbolProps("xmark")} size={14} tintColor={c.background} style={{ width: 14, height: 14 }} />
                      </View>
                    </Pressable>
                  </View>
                ))}
                {photos.length < MAX_REVIEW_PHOTOS && photoPickerAvailable ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Add photos"
                    onPress={() => void addPhotos()}
                    className="active:opacity-70"
                    style={{
                      width: 88,
                      height: 88,
                      borderRadius: radius.control,
                      backgroundColor: c.secondary,
                      alignItems: "center",
                      justifyContent: "center",
                      gap: space.inline,
                    }}
                  >
                    <SymbolView {...symbolProps("camera")} size={24} tintColor={c.primary} style={{ width: 24, height: 24 }} />
                    <Text style={{ fontSize: 13, fontWeight: "600", color: c.primary }}>Add</Text>
                  </Pressable>
                ) : null}
              </View>
              <Text style={{ fontSize: 13, color: c.mutedForeground }}>
                {photoPickerAvailable
                  ? `Up to ${MAX_REVIEW_PHOTOS} photos of your food.`
                  : "Adding photos needs the latest version of the app."}
              </Text>
            </View>

            <View style={{ gap: space.stack }}>
              <Text style={{ fontSize: 15, fontWeight: "600", color: c.foreground }}>Name shown with your review</Text>
              <Input value={name} onChangeText={setName} maxLength={40} autoComplete="name" textContentType="name" accessibilityLabel="Name shown with your review" />
            </View>

            <View style={{ gap: space.item }}>
              {error ? <Text className="text-destructive">{error}</Text> : null}
              <Button disabled={busy} onPress={() => void post()} className={busy ? "opacity-60" : ""}>
                {busy ? "Posting…" : "Post review"}
              </Button>
            </View>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
