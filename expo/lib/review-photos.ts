import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

import { createReviewPhotoUploads } from "./api.gen";

export const MAX_REVIEW_PHOTOS = 3;

type ContentType = "image/jpeg" | "image/png" | "image/webp" | "image/heic";
export interface PickedPhoto {
  uri: string;
  contentType: ContentType;
}

/** False in a version of the app installed before photo reviews were added. */
export const photoPickerAvailable = Platform.OS === "web" || !!requireOptionalNativeModule("ExponentImagePicker");

const ALLOWED: readonly string[] = ["image/jpeg", "image/png", "image/webp", "image/heic"];

/** Opens the photo library and resolves with the chosen photos (none when the person cancels). */
export async function pickReviewPhotos(limit: number): Promise<PickedPhoto[]> {
  if (!photoPickerAvailable || limit <= 0) return [];
  // Loaded here, not at the top of the file: an older installed version has no native picker and would stop at launch.
  const ImagePicker = require("expo-image-picker") as typeof import("expo-image-picker");
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
    quality: 0.7,
  });
  if (result.canceled) return [];
  return result.assets.slice(0, limit).map((asset) => ({
    uri: asset.uri,
    contentType: (asset.mimeType && ALLOWED.includes(asset.mimeType) ? asset.mimeType : "image/jpeg") as ContentType,
  }));
}

/** Uploads the photos into the signed-in customer's folder and resolves with their stored paths. */
export async function uploadReviewPhotos(photos: readonly PickedPhoto[]): Promise<string[]> {
  if (photos.length === 0) return [];
  const { uploads } = await createReviewPhotoUploads({ contentTypes: photos.map((p) => p.contentType) });
  const paths: string[] = [];
  for (const [i, upload] of uploads.entries()) {
    const photo = photos[i];
    if (!photo) continue;
    const body = await (await fetch(photo.uri)).blob();
    const response = await fetch(upload.uploadUrl, {
      method: "PUT",
      headers: { "content-type": photo.contentType, "x-upsert": "false" },
      body,
    });
    if (!response.ok) throw new Error("Photo upload failed");
    paths.push(upload.path);
  }
  return paths;
}
