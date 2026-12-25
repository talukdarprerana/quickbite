import type { CreateOrderOutput } from "./api.gen";

// The order just placed, handed from the cart to the confirmation screen.
let lastOrder: CreateOrderOutput | null = null;

export function setLastOrder(order: CreateOrderOutput) {
  lastOrder = order;
}

export function getLastOrder(): CreateOrderOutput | null {
  return lastOrder;
}
