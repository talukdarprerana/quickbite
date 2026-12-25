// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface CreateOrderInput {
  /**
   * @minItems 1
   * @maxItems 40
   */
  items: {
    dishId: string;
    quantity: number;
  }[];
}
export interface CreateOrderOutput {
  id: string;
  status: string;
  subtotal: number;
  deliveryTotal: number;
  total: number;
  items: {
    dishId: string;
    name: string;
    price: number;
    quantity: number;
    restaurantId: string;
    restaurantName: string;
  }[];
  createdAt: string;
}
/** Places one order that can hold dishes from several restaurants; prices come from the menu. */
export function createOrder(input: CreateOrderInput): Promise<CreateOrderOutput> {
  return api.post<CreateOrderOutput>(`/api/public/orders`, input);
}

export interface CreateReviewInput {
  dishId: string;
  rating: number;
  body: string;
  authorName: string;
  /**
   * @maxItems 3
   */
  photoPaths: string[];
}
export interface CreateReviewOutput {
  id: string;
  authorName: string;
  rating: number;
  body: string;
  photoUrls: string[];
  isSample: boolean;
  createdAt: string;
}
/** Posts the signed-in customer's rating and review of a dish. */
export function createReview(input: CreateReviewInput): Promise<CreateReviewOutput> {
  const { dishId, ...rest } = input;
  return api.post<CreateReviewOutput>(`/api/public/dishes/${encodeURIComponent(String(dishId))}/reviews`, rest);
}

export interface CreateReviewPhotoUploadsInput {
  /**
   * @minItems 1
   * @maxItems 3
   */
  contentTypes: ("image/jpeg" | "image/png" | "image/webp" | "image/heic")[];
}
export interface CreateReviewPhotoUploadsOutput {
  uploads: {
    path: string;
    uploadUrl: string;
    contentType: string;
  }[];
}
/** Gives the signed-in customer one upload address per review photo, in their own folder. */
export function createReviewPhotoUploads(input: CreateReviewPhotoUploadsInput): Promise<CreateReviewPhotoUploadsOutput> {
  return api.post<CreateReviewPhotoUploadsOutput>(`/api/public/review-photo-uploads`, input);
}

export interface GetCatalogOutput {
  restaurants: {
    id: string;
    name: string;
    cuisine: string;
    etaMinutes: number;
    deliveryFee: number;
    ratingAverage: number | null;
    reviewCount: number;
    dishes: {
      id: string;
      restaurantId: string;
      name: string;
      description: string;
      price: number;
      isVeg: boolean;
      ratingAverage: number | null;
      reviewCount: number;
    }[];
  }[];
}
/** Every restaurant with its menu and each dish's rating. */
export function getCatalog(): Promise<GetCatalogOutput> {
  return api.get<GetCatalogOutput>(`/api/public/catalog`);
}

export interface ListDishReviewsInput {
  dishId: string;
}
export interface ListDishReviewsOutput {
  summary: {
    average: number | null;
    count: number;
    histogram: number[];
  };
  reviews: {
    id: string;
    authorName: string;
    rating: number;
    body: string;
    photoUrls: string[];
    isSample: boolean;
    createdAt: string;
  }[];
}
/** A dish's rating summary and its newest reviews, with their photos. */
export function listDishReviews(input: ListDishReviewsInput): Promise<ListDishReviewsOutput> {
  const { dishId, ...rest } = input;
  return api.get<ListDishReviewsOutput>(`/api/public/dishes/${encodeURIComponent(String(dishId))}/reviews` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface ListMyOrdersOutput {
  orders: {
    id: string;
    status: string;
    subtotal: number;
    deliveryTotal: number;
    total: number;
    items: {
      dishId: string;
      name: string;
      price: number;
      quantity: number;
      restaurantId: string;
      restaurantName: string;
    }[];
    createdAt: string;
  }[];
}
/** The signed-in customer's orders, newest first. */
export function listMyOrders(): Promise<ListMyOrdersOutput> {
  return api.get<ListMyOrdersOutput>(`/api/public/orders`);
}
