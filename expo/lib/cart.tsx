import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { billFor, type CartBill } from "./cart-math";
import { type Dish, useCatalog } from "./catalog";

const STORAGE_KEY = "quickbite.cart.v1";

type CartState = {
  quantities: Record<string, number>;
  quantityOf: (dishId: string) => number;
  setQuantity: (dishId: string, quantity: number) => void;
  clear: () => void;
  bill: CartBill<Dish>;
};

const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { restaurants } = useCatalog();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [restored, setRestored] = useState(false);

  // The cart survives closing the app: a half-built order is waiting where it was left.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved: unknown = JSON.parse(raw);
        if (saved && typeof saved === "object") {
          const clean: Record<string, number> = {};
          for (const [id, n] of Object.entries(saved)) if (typeof n === "number" && n > 0) clean[id] = Math.floor(n);
          setQuantities((current) => ({ ...clean, ...current }));
        }
      })
      .catch(() => undefined)
      .finally(() => setRestored(true));
  }, []);

  useEffect(() => {
    if (restored) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(quantities)).catch(() => undefined);
  }, [quantities, restored]);

  const setQuantity = useCallback((dishId: string, quantity: number) => {
    setQuantities((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[dishId];
      else next[dishId] = Math.min(20, quantity);
      return next;
    });
  }, []);
  const clear = useCallback(() => setQuantities({}), []);

  const value = useMemo<CartState>(() => {
    const dishes = restaurants.flatMap((r) => r.dishes);
    const fees = Object.fromEntries(restaurants.map((r) => [r.id, r.deliveryFee]));
    return {
      quantities,
      quantityOf: (id) => quantities[id] ?? 0,
      setQuantity,
      clear,
      bill: billFor(quantities, dishes, fees),
    };
  }, [quantities, restaurants, setQuantity, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartState {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart needs CartProvider");
  return value;
}
