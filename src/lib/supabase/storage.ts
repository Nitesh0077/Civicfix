import { createClient } from "./client";

export const COMPLAINT_IMAGES_BUCKET = "complaint-images";
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB limit
export const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

export interface ImageValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validates file type and size before upload
 */
export function validateComplaintImage(file: File): ImageValidationResult {
  if (!file) {
    return { isValid: false, error: "No file selected." };
  }

  // Validate size
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      isValid: false,
      error: `File size exceeds 10 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    };
  }

  // Validate MIME type
  const isMimeValid = ALLOWED_MIME_TYPES.includes(file.type.toLowerCase());
  const isExtensionValid = ALLOWED_EXTENSIONS.some((ext) =>
    file.name.toLowerCase().endsWith(ext)
  );

  if (!isMimeValid && !isExtensionValid) {
    return {
      isValid: false,
      error: "Only JPEG, PNG, and WEBP images are allowed.",
    };
  }

  return { isValid: true };
}

/**
 * Uploads a complaint image file to Supabase Storage bucket 'complaint-images'
 * and returns the public or accessible image_url.
 */
export async function uploadComplaintImage(
  file: File,
  userId?: string
): Promise<{ url: string | null; error: string | null }> {
  const validation = validateComplaintImage(file);
  if (!validation.isValid) {
    return { url: null, error: validation.error || "Invalid file" };
  }

  const supabase = createClient();
  const fileExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const userPrefix = userId ? `${userId}/` : "anonymous/";
  const uniqueName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
  const filePath = `${userPrefix}${uniqueName}`;

  try {
    const { error: uploadError } = await supabase.storage
      .from(COMPLAINT_IMAGES_BUCKET)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || "image/jpeg",
      });

    if (uploadError) {
      // If bucket doesn't exist yet or storage not configured in dev, fall back gracefully
      return { url: null, error: uploadError.message };
    }

    const { data: urlData } = supabase.storage
      .from(COMPLAINT_IMAGES_BUCKET)
      .getPublicUrl(filePath);

    return { url: urlData.publicUrl, error: null };
  } catch (err) {
    return {
      url: null,
      error: err instanceof Error ? err.message : "Failed to upload image",
    };
  }
}
