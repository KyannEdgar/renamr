import { z } from "zod";

export const IMAGE_ID_REGEX = /^[0-9A-HJKMNP-TV-Z]{26}$/i;

export const imagePathParamsSchema = z.object({
  imageId: z.string().regex(IMAGE_ID_REGEX, "Invalid imageId format"),
});

export const listImagesQuerySchema = z.object({
  limit: z
    .string()
    .optional()
    .refine((val) => val === undefined || /^\d+$/.test(val), {
      message: "limit must be an integer",
    })
    .transform((val) => (val ? parseInt(val, 10) : 50))
    .refine((val) => !isNaN(val) && val > 0 && val <= 100, {
      message: "limit must be between 1 and 100",
    }),
});

export type ValidatedImagePathParams = z.infer<typeof imagePathParamsSchema>;
export type ValidatedListImagesQuery = z.infer<typeof listImagesQuerySchema>;
