import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Order, OrderItem, toIso } from "@/lib/api-schemas/quickbite";
import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { computeOrderTotals } from "@/lib/order-totals";

const COLUMNS = "id, status, subtotal, delivery_total, total, items, created_at";

type OrderRow = {
  id: string;
  status: string;
  subtotal: number;
  delivery_total: number;
  total: number;
  items: unknown;
  created_at: string;
};

const toOrder = (row: OrderRow) => ({
  id: row.id,
  status: row.status,
  subtotal: row.subtotal,
  deliveryTotal: row.delivery_total,
  total: row.total,
  items: z.array(OrderItem).parse(row.items),
  createdAt: toIso(row.created_at),
});

export const Route = createFileRoute("/api/public/orders")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMyOrders",
        summary: "The signed-in customer's orders, newest first.",
        output: z.object({ orders: z.array(Order) }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("orders")
            .select(COLUMNS)
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .order("id")
            .limit(50);
          if (error) throw error;
          return { orders: data.map(toOrder) };
        },
      }),
      apiPost({
        name: "createOrder",
        summary: "Places one order that can hold dishes from several restaurants; prices come from the menu.",
        input: z.object({
          items: z
            .array(z.object({ dishId: z.string().min(1).max(80), quantity: z.number().int().min(1).max(20) }))
            .min(1)
            .max(40),
        }),
        output: Order,
        handler: async ({ input, supabase, userId }) => {
          const ids = [...new Set(input.items.map((item) => item.dishId))];
          if (ids.length !== input.items.length) throw apiError(400, "A dish is listed twice");
          const [dishes, restaurants] = await Promise.all([
            supabase.from("dishes").select("id, restaurant_id, name, price").in("id", ids),
            supabase.from("restaurants").select("id, name, delivery_fee"),
          ]);
          if (dishes.error) throw dishes.error;
          if (restaurants.error) throw restaurants.error;
          if (dishes.data.length !== ids.length) throw apiError(400, "A dish is no longer on the menu");

          const fees = Object.fromEntries(restaurants.data.map((row) => [row.id, row.delivery_fee]));
          const names = new Map(restaurants.data.map((row) => [row.id, row.name]));
          const totals = computeOrderTotals(
            input.items,
            dishes.data.map((dish) => ({ id: dish.id, restaurantId: dish.restaurant_id, price: dish.price })),
            fees,
          );
          const byId = new Map(dishes.data.map((dish) => [dish.id, dish]));
          const items = input.items.flatMap((item) => {
            const dish = byId.get(item.dishId);
            if (!dish) return [];
            return {
              dishId: dish.id,
              name: dish.name,
              price: dish.price,
              quantity: item.quantity,
              restaurantId: dish.restaurant_id,
              restaurantName: names.get(dish.restaurant_id) ?? "",
            };
          });

          const { data, error } = await supabase
            .from("orders")
            .insert({
              user_id: userId,
              items,
              subtotal: totals.subtotal,
              delivery_total: totals.deliveryTotal,
              total: totals.total,
            })
            .select(COLUMNS)
            .single();
          if (error) throw error;
          return toOrder(data);
        },
      }),
    ),
  },
});
