import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { MAX_REVIEW_PHOTOS, Review, ReviewSummary, REVIEW_PHOTO_BUCKET, toIso } from "@/lib/api-schemas/quickbite";
import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";

const COLUMNS = "id, author_name, rating, body, photo_paths, is_sample, created_at";

export const Route = createFileRoute("/api/public/dishes/$dishId/reviews")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listDishReviews",
        summary: "A dish's rating summary and its newest reviews, with their photos.",
        public: true,
        input: z.object({ dishId: z.string().min(1).max(80) }),
        output: z.object({ summary: ReviewSummary, reviews: z.array(Review) }),
        handler: async ({ input, supabase }) => {
          const [list, stars] = await Promise.all([
            supabase
              .from("reviews")
              .select(COLUMNS)
              .eq("dish_id", input.dishId)
              .order("created_at", { ascending: false })
              .order("id")
              .limit(50),
            supabase.from("reviews").select("rating").eq("dish_id", input.dishId).limit(5000),
          ]);
          if (list.error) throw list.error;
          if (stars.error) throw stars.error;

          const histogram = [0, 0, 0, 0, 0];
          let sum = 0;
          for (const row of stars.data) {
            const slot = Math.min(5, Math.max(1, row.rating)) - 1;
            histogram[slot] = (histogram[slot] ?? 0) + 1;
            sum += row.rating;
          }
          const count = stars.data.length;

          const paths = list.data.flatMap((row) => row.photo_paths);
          const urlByPath = new Map<string, string>();
          if (paths.length > 0) {
            const signed = await supabase.storage.from(REVIEW_PHOTO_BUCKET).createSignedUrls(paths, 60 * 60);
            if (signed.error) throw signed.error;
            for (const entry of signed.data) {
              if (entry.path && entry.signedUrl) urlByPath.set(entry.path, entry.signedUrl);
            }
          }

          return {
            summary: { average: count > 0 ? Math.round((sum / count) * 10) / 10 : null, count, histogram },
            reviews: list.data.map((row) => ({
              id: row.id,
              authorName: row.author_name,
              rating: row.rating,
              body: row.body,
              photoUrls: row.photo_paths.flatMap((path) => urlByPath.get(path) ?? []),
              isSample: row.is_sample,
              createdAt: toIso(row.created_at),
            })),
          };
        },
      }),
      apiPost({
        name: "createReview",
        summary: "Posts the signed-in customer's rating and review of a dish.",
        input: z.object({
          dishId: z.string().min(1).max(80),
          rating: z.number().int().min(1).max(5),
          body: z.string().trim().max(1000),
          authorName: z.string().trim().min(1).max(40),
          photoPaths: z.array(z.string().min(1).max(200)).max(MAX_REVIEW_PHOTOS),
        }),
        output: Review,
        handler: async ({ input, supabase, userId }) => {
          // A photo counts only when this customer uploaded it: their uploads live in a folder named after them.
          if (input.photoPaths.some((path) => !path.startsWith(`${userId}/`) || path.includes(".."))) {
            throw apiError(400, "Photo not recognised");
          }
          const { data, error } = await supabase
            .from("reviews")
            .insert({
              dish_id: input.dishId,
              user_id: userId,
              author_name: input.authorName,
              rating: input.rating,
              body: input.body,
              photo_paths: input.photoPaths,
            })
            .select(COLUMNS)
            .single();
          if (error) {
            if (error.code === "23503") throw apiError(404, "Dish not found");
            throw error;
          }
          let photoUrls: string[] = [];
          if (data.photo_paths.length > 0) {
            const signed = await supabase.storage
              .from(REVIEW_PHOTO_BUCKET)
              .createSignedUrls(data.photo_paths, 60 * 60);
            if (!signed.error) photoUrls = signed.data.flatMap((entry) => entry.signedUrl ?? []);
          }
          return {
            id: data.id,
            authorName: data.author_name,
            rating: data.rating,
            body: data.body,
            photoUrls,
            isSample: data.is_sample,
            createdAt: toIso(data.created_at),
          };
        },
      }),
    ),
  },
});
