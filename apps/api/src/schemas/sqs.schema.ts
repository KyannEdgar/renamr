import { z } from "zod";

export const s3RecordSchema = z.object({
  s3: z
    .object({
      bucket: z
        .object({
          name: z.string().optional(),
        })
        .optional(),
      object: z
        .object({
          key: z.string().optional(),
        })
        .optional(),
    })
    .optional(),
});

export const s3EventNotificationSchema = z.object({
  Records: z.array(s3RecordSchema).optional(),
  Event: z.string().optional(),
});

export type ValidatedS3Notification = z.infer<typeof s3EventNotificationSchema>;
