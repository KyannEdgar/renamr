import { z } from "zod";
import { AllowedMimeTypes } from "@image-renamer/shared";

export const uploadRequestSchema = z
  .object({
    filename: z
      .string({ required_error: "filename is required" })
      .trim()
      .min(1, "filename is required (max 255 characters)")
      .max(255, "filename is required (max 255 characters)"),
    contentType: z.enum([AllowedMimeTypes.JPEG, AllowedMimeTypes.PNG], {
      errorMap: () => ({ message: "contentType must be image/jpeg or image/png" }),
    }),
  })
  .strict();

export type ValidatedUploadRequest = z.infer<typeof uploadRequestSchema>;
