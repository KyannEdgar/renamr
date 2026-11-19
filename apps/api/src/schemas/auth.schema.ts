import { z } from "zod";

export const USER_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

export const jwtClaimsSchema = z.object({
  sub: z
    .string({ required_error: "Unauthorized" })
    .min(1, "Unauthorized")
    .max(64, "Unauthorized")
    .regex(USER_ID_REGEX, "Unauthorized"),
});

export type ValidatedJwtClaims = z.infer<typeof jwtClaimsSchema>;
