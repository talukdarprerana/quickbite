import { z } from "zod/v4";

export const Dish = z.object({
  id: z.string(),
  restaurantId: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  isVeg: z.boolean(),
  ratingAverage: z.number().nullable(),
  reviewCount: z.number(),
});

export const Restaurant = z.object({
  id: z.string(),
  name: z.string(),
  cuisine: z.string(),
  etaMinutes: z.number(),
  deliveryFee: z.number(),
  ratingAverage: z.number().nullable(),
  reviewCount: z.number(),
  dishes: z.array(Dish),
});

export const Review = z.object({
  id: z.string(),
  authorName: z.string(),
  rating: z.number(),
  body: z.string(),
  photoUrls: z.array(z.string()),
  isSample: z.boolean(),
  createdAt: z.iso.datetime({ offset: true }),
});

export const ReviewSummary = z.object({
  average: z.number().nullable(),
  count: z.number(),
  // How many reviews gave 1, 2, 3, 4 and 5 stars, in that order.
  histogram: z.array(z.number()),
});

export const OrderItem = z.object({
  dishId: z.string(),
  name: z.string(),
  price: z.number(),
  quantity: z.number(),
  restaurantId: z.string(),
  restaurantName: z.string(),
});

export const Order = z.object({
  id: z.string(),
  status: z.string(),
  subtotal: z.number(),
  deliveryTotal: z.number(),
  total: z.number(),
  items: z.array(OrderItem),
  createdAt: z.iso.datetime({ offset: true }),
});

export const REVIEW_PHOTO_BUCKET = "review-photos";
export const MAX_REVIEW_PHOTOS = 3;

// Postgres timestamps come back as "+00:00" offsets, which the datetime schema accepts as is.
export const toIso = (value: string) => new Date(value).toISOString();
