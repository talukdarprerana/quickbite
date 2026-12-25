import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Restaurant } from "@/lib/api-schemas/quickbite";
import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/catalog")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getCatalog",
        summary: "Every restaurant with its menu and each dish's rating.",
        public: true,
        output: z.object({ restaurants: z.array(Restaurant) }),
        handler: async ({ supabase }) => {
          const [restaurants, dishes, ratings] = await Promise.all([
            supabase.from("restaurants").select("id, name, cuisine, eta_minutes, delivery_fee").order("sort"),
            supabase.from("dishes").select("id, restaurant_id, name, description, price, is_veg").order("sort"),
            supabase.from("dish_ratings").select("dish_id, average, review_count"),
          ]);
          if (restaurants.error) throw restaurants.error;
          if (dishes.error) throw dishes.error;
          if (ratings.error) throw ratings.error;
          const ratingByDish = new Map(ratings.data.map((row) => [row.dish_id, row]));
          return {
            restaurants: restaurants.data.map((restaurant) => {
              const menu = dishes.data
                .filter((dish) => dish.restaurant_id === restaurant.id)
                .map((dish) => {
                  const rating = ratingByDish.get(dish.id);
                  return {
                    id: dish.id,
                    restaurantId: dish.restaurant_id,
                    name: dish.name,
                    description: dish.description,
                    price: dish.price,
                    isVeg: dish.is_veg,
                    ratingAverage: rating?.average ?? null,
                    reviewCount: rating?.review_count ?? 0,
                  };
                });
              const reviewCount = menu.reduce((sum, dish) => sum + dish.reviewCount, 0);
              const stars = menu.reduce((sum, dish) => sum + (dish.ratingAverage ?? 0) * dish.reviewCount, 0);
              return {
                id: restaurant.id,
                name: restaurant.name,
                cuisine: restaurant.cuisine,
                etaMinutes: restaurant.eta_minutes,
                deliveryFee: restaurant.delivery_fee,
                ratingAverage: reviewCount > 0 ? Math.round((stars / reviewCount) * 10) / 10 : null,
                reviewCount,
                dishes: menu,
              };
            }),
          };
        },
      }),
    ),
  },
});
