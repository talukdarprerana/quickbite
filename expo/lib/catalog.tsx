import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { getCatalog, type GetCatalogOutput } from "./api.gen";

export type Restaurant = GetCatalogOutput["restaurants"][number];
export type Dish = Restaurant["dishes"][number];

type CatalogState = {
  status: "loading" | "ready" | "error";
  restaurants: Restaurant[];
  /** Fetches the menu again; ratings change as reviews come in. */
  refresh: () => Promise<void>;
  dish: (dishId: string) => Dish | undefined;
  restaurant: (restaurantId: string) => Restaurant | undefined;
};

const CatalogContext = createContext<CatalogState | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [status, setStatus] = useState<CatalogState["status"]>("loading");
  const loaded = useRef(false);

  const refresh = useCallback(async () => {
    if (!loaded.current) setStatus("loading");
    try {
      const result = await getCatalog();
      loaded.current = true;
      setRestaurants(result.restaurants);
      setStatus("ready");
    } catch {
      // A failed refresh keeps the menu already on screen.
      if (!loaded.current) setStatus("error");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<CatalogState>(() => {
    const dishes = new Map(restaurants.flatMap((r) => r.dishes).map((d) => [d.id, d]));
    const byId = new Map(restaurants.map((r) => [r.id, r]));
    return { status, restaurants, refresh, dish: (id) => dishes.get(id), restaurant: (id) => byId.get(id) };
  }, [restaurants, status, refresh]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogState {
  const value = useContext(CatalogContext);
  if (!value) throw new Error("useCatalog needs CatalogProvider");
  return value;
}
