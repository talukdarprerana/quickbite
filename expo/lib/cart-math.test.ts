import { expect, test } from "bun:test";

import { billFor } from "./cart-math";

const dishes = [
  { id: "biryani", restaurantId: "nawabs", price: 289 },
  { id: "meetha", restaurantId: "nawabs", price: 119 },
  { id: "dosa", restaurantId: "dosa-durbar", price: 129 },
];
const fees = { nawabs: 39, "dosa-durbar": 19 };

test("one cart holds dishes from several restaurants at the same time", () => {
  const bill = billFor({ biryani: 2, dosa: 1 }, dishes, fees);
  expect(bill.groups.map((g) => g.restaurantId)).toEqual(["nawabs", "dosa-durbar"]);
  expect(bill.itemCount).toBe(3);
  expect(bill.subtotal).toBe(707);
  expect(bill.deliveryTotal).toBe(58);
  expect(bill.total).toBe(765);
});

test("each restaurant's delivery fee is charged once", () => {
  const bill = billFor({ biryani: 1, meetha: 3 }, dishes, fees);
  expect(bill.groups).toHaveLength(1);
  expect(bill.deliveryTotal).toBe(39);
});
