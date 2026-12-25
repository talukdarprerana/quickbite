import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { MAX_REVIEW_PHOTOS, REVIEW_PHOTO_BUCKET } from "@/lib/api-schemas/quickbite";
import { apiHandlers, apiPost } from "@/lib/api-route";

const EXTENSIONS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic" } as const;

export const Route = createFileRoute("/api/public/review-photo-uploads")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createReviewPhotoUploads",
        summary: "Gives the signed-in customer one upload address per review photo, in their own folder.",
        input: z.object({
          contentTypes: z
            .array(z.enum(["image/jpeg", "image/png", "image/webp", "image/heic"]))
            .min(1)
            .max(MAX_REVIEW_PHOTOS),
        }),
        output: z.object({
          uploads: z.array(z.object({ path: z.string(), uploadUrl: z.string(), contentType: z.string() })),
        }),
        handler: async ({ input, supabase, userId }) => {
          const uploads = [];
          for (const contentType of input.contentTypes) {
            const path = `${userId}/${crypto.randomUUID()}.${EXTENSIONS[contentType]}`;
            const { data, error } = await supabase.storage.from(REVIEW_PHOTO_BUCKET).createSignedUploadUrl(path);
            if (error) throw error;
            uploads.push({ path: data.path, uploadUrl: data.signedUrl, contentType });
          }
          return { uploads };
        },
      }),
    ),
  },
});
