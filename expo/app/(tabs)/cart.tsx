import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";

import { AddControl } from "@/components/app/AddControl";
import { Display } from "@/components/app/Display";
import { DishPhoto } from "@/components/app/Photo";
import { EmptyState } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { createOrder } from "@/lib/api.gen";
import { signInMessage } from "@/lib/auth-messages";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { plural, rupees } from "@/lib/format";
import { success } from "@/lib/haptics";
import { setLastOrder } from "@/lib/last-order";
import { readable } from "@/lib/layout";
import { signIn, useLovableSession } from "@/lib/lovable-auth-phone";
import { useTabInsets } from "@/lib/screen";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";

export default function CartScreen() {
  const c = useThemeColors();
  const pad = useTabInsets();
  const toast = useToast();
  const session = useLovableSession();
  const { restaurant } = useCatalog();
  const { bill, quantities, clear, setQuantity } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (bill.itemCount === 0) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: pad.top, paddingBottom: pad.bottom }}>
        <EmptyState
          title="Your cart is empty"
          description="Add dishes from as many restaurants as you like. They all go in this one cart."
          action={{ label: "Browse restaurants", onPress: () => router.navigate("/") }}
        />
      </View>
    );
  }

  const emptyCart = () => {
    const before = { ...quantities };
    clear();
    toast.show({
      message: "Cart emptied",
      action: { label: "Undo", onPress: () => Object.entries(before).forEach(([id, n]) => setQuantity(id, n)) },
    });
  };

  const placeOrder = async () => {
    setBusy(true);
    setError(null);
    try {
      const order = await createOrder({
        items: bill.groups.flatMap((g) => g.lines.map((line) => ({ dishId: line.dish.id, quantity: line.quantity }))),
      });
      setLastOrder(order);
      success();
      clear();
      router.push("/order-placed");
    } catch {
      setError("Your order could not be placed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const startSignIn = () => {
    setError(null);
    signIn().catch((caught: unknown) => setError(signInMessage(caught)));
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingTop: pad.top + space.inset, paddingBottom: pad.bottom + space.group, paddingHorizontal: space.margin }]}
    >
      <Display size={34}>Your cart</Display>
      <Text style={{ fontSize: 15, color: c.mutedForeground, marginTop: space.inline }}>
        {plural(bill.itemCount, "item")} from {plural(bill.groups.length, "restaurant")}, in one order
      </Text>

      {bill.groups.map((group) => {
        const place = restaurant(group.restaurantId);
        return (
          <View key={group.restaurantId} style={{ marginTop: space.group }}>
            <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginBottom: space.stack }}>
              <Display size={20} numberOfLines={1} style={{ flex: 1 }}>
                {place?.name}
              </Display>
              <Text style={{ fontSize: 13, color: c.mutedForeground }}>Arrives in {place?.etaMinutes} min</Text>
            </View>
            {group.lines.map((line, index) => (
              <View key={line.dish.id}>
                {index > 0 ? <View style={{ height: hairline, backgroundColor: c.border, marginLeft: 56 + space.item }} /> : null}
                <View style={{ flexDirection: "row", alignItems: "center", gap: space.item, paddingVertical: space.item }}>
                  <DishPhoto dishId={line.dish.id} radius={radius.control} style={{ width: 56, height: 56 }} />
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={2} style={{ fontSize: 15, fontWeight: "600", color: c.foreground }}>
                      {line.dish.name}
                    </Text>
                    <Text style={{ fontSize: 15, color: c.mutedForeground, fontVariant: ["tabular-nums"] }}>
                      {rupees(line.dish.price * line.quantity)}
                    </Text>
                  </View>
                  <AddControl dishId={line.dish.id} name={line.dish.name} width={104} />
                </View>
              </View>
            ))}
          </View>
        );
      })}

      <View style={{ marginTop: space.group, gap: space.stack }}>
        <BillLine label="Dishes" value={rupees(bill.subtotal)} />
        {bill.groups.map((group) => {
          const place = restaurant(group.restaurantId);
          return <BillLine key={group.restaurantId} label={`Delivery from ${place?.name ?? ""}`} value={rupees(place?.deliveryFee ?? 0)} />;
        })}
        <View style={{ height: hairline, backgroundColor: c.border, marginVertical: space.inline }} />
        <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 17, fontWeight: "600", color: c.foreground }}>To pay on delivery</Text>
          <Display size={28} style={{ fontVariant: ["tabular-nums"] }}>
            {rupees(bill.total)}
          </Display>
        </View>
      </View>

      <View style={{ marginTop: space.group, gap: space.item }}>
        {error ? <Text className="text-destructive">{error}</Text> : null}
        {session.status === "signedIn" ? (
          <Button disabled={busy} onPress={() => void placeOrder()} className={busy ? "opacity-60" : ""}>
            {busy ? "Placing your order…" : "Place order"}
          </Button>
        ) : (
          <Button disabled={session.status === "loading"} onPress={startSignIn}>
            Sign in to place order
          </Button>
        )}
        <Button variant="ghost" onPress={emptyCart}>
          Empty cart
        </Button>
      </View>
    </ScrollView>
  );
}

function BillLine({ label, value }: { label: string; value: string }) {
  const c = useThemeColors();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space.item }}>
      <Text numberOfLines={1} style={{ flex: 1, fontSize: 15, color: c.mutedForeground }}>
        {label}
      </Text>
      <Text style={{ fontSize: 15, color: c.foreground, fontVariant: ["tabular-nums"] }}>{value}</Text>
    </View>
  );
}
