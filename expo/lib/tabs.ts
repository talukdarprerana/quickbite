import type { AndroidSymbol } from "expo-symbols";
import type { SFSymbol } from "sf-symbols-typescript";

import { palette } from "./theme";

export interface AppTab {
  name: "index" | "cart" | "orders" | "account";
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
}

// The one list both tab layouts map over.
export const tabs: AppTab[] = [
  { name: "index", title: "Restaurants", sf: { default: "fork.knife", selected: "fork.knife" }, md: "restaurant", web: "restaurant" },
  { name: "cart", title: "Cart", sf: { default: "cart", selected: "cart.fill" }, md: "shopping_cart", web: "shopping_cart" },
  { name: "orders", title: "Orders", sf: { default: "bag", selected: "bag.fill" }, md: "shopping_bag", web: "shopping_bag" },
  { name: "account", title: "Account", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
];

export const accent = palette.light.primary;
export const accentDark = palette.dark.primary;
export const accentTint = palette.light.secondary;
export const accentTintDark = palette.dark.secondary;
