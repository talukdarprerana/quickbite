// The bill the cart shows. The backend works the same sum out again from the menu when the order is placed.

export interface CartDish {
  id: string;
  restaurantId: string;
  price: number;
}

export interface CartGroup<D extends CartDish> {
  restaurantId: string;
  lines: { dish: D; quantity: number }[];
  subtotal: number;
}

export interface CartBill<D extends CartDish> {
  groups: CartGroup<D>[];
  itemCount: number;
  subtotal: number;
  deliveryTotal: number;
  total: number;
}

/** Groups the cart by restaurant: one order, a delivery (and a delivery fee) from each restaurant in it. */
export function billFor<D extends CartDish>(
  quantities: Readonly<Record<string, number>>,
  dishes: readonly D[],
  deliveryFees: Readonly<Record<string, number>>,
): CartBill<D> {
  const groups: CartGroup<D>[] = [];
  let itemCount = 0;
  for (const dish of dishes) {
    const quantity = quantities[dish.id] ?? 0;
    if (quantity <= 0) continue;
    let group = groups.find((g) => g.restaurantId === dish.restaurantId);
    if (!group) {
      group = { restaurantId: dish.restaurantId, lines: [], subtotal: 0 };
      groups.push(group);
    }
    group.lines.push({ dish, quantity });
    group.subtotal += dish.price * quantity;
    itemCount += quantity;
  }
  const subtotal = groups.reduce((sum, g) => sum + g.subtotal, 0);
  const deliveryTotal = groups.reduce((sum, g) => sum + (deliveryFees[g.restaurantId] ?? 0), 0);
  return { groups, itemCount, subtotal, deliveryTotal, total: subtotal + deliveryTotal };
}
