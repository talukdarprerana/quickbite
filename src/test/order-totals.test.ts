import { describe, expect, it } from "vitest";

import { computeOrderTotals } from "@/lib/order-totals";

const dishes = [
  { id: "biryani", restaurantId: "nawabs", price: 289 },
  { id: "meetha", restaurantId: "nawabs", price: 119 },
  { id: "dosa", restaurantId: "dosa-durbar", price: 129 },
];
const fees = { nawabs: 39, "dosa-durbar": 19 };

describe("computeOrderTotals", () => {
  it("lets one order hold dishes from several restaurants", () => {
    const totals = computeOrderTotals(
      [
        { dishId: "biryani", quantity: 2 },
        { dishId: "dosa", quantity: 1 },
      ],
      dishes,
      fees,
    );
    expect(totals.restaurantIds).toEqual(["nawabs", "dosa-durbar"]);
    expect(totals.subtotal).toBe(707);
    expect(totals.deliveryTotal).toBe(58);
    expect(totals.total).toBe(765);
  });

  it("charges a restaurant's delivery fee once, however many of its dishes are ordered", () => {
    const totals = computeOrderTotals(
      [
        { dishId: "biryani", quantity: 1 },
        { dishId: "meetha", quantity: 3 },
      ],
      dishes,
      fees,
    );
    expect(totals.deliveryTotal).toBe(39);
    expect(totals.total).toBe(289 + 357 + 39);
  });

  it("refuses a dish that is not on any menu", () => {
    expect(() => computeOrderTotals([{ dishId: "ghost", quantity: 1 }], dishes, fees)).toThrow();
  });
});
