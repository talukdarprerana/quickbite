// What an order costs. One order can hold dishes from several restaurants; each restaurant in it
// delivers separately and charges its own delivery fee once.

export interface PricedDish {
  id: string;
  restaurantId: string;
  price: number;
}

export interface OrderLine {
  dishId: string;
  quantity: number;
}

export interface OrderTotals {
  subtotal: number;
  deliveryTotal: number;
  total: number;
  restaurantIds: string[];
}

export function computeOrderTotals(
  lines: readonly OrderLine[],
  dishes: readonly PricedDish[],
  deliveryFees: Readonly<Record<string, number>>,
): OrderTotals {
  const byId = new Map(dishes.map((dish) => [dish.id, dish]));
  let subtotal = 0;
  const restaurantIds: string[] = [];
  for (const line of lines) {
    const dish = byId.get(line.dishId);
    if (!dish) throw new Error(`Unknown dish ${line.dishId}`);
    subtotal += dish.price * line.quantity;
    if (!restaurantIds.includes(dish.restaurantId)) restaurantIds.push(dish.restaurantId);
  }
  const deliveryTotal = restaurantIds.reduce((sum, id) => sum + (deliveryFees[id] ?? 0), 0);
  return { subtotal, deliveryTotal, total: subtotal + deliveryTotal, restaurantIds };
}
