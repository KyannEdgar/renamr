import { describe, it, expect } from "vitest";
import { jwtClaimsSchema, USER_ID_REGEX } from "../../../src/schemas/auth.schema";

describe("auth.schema & USER_ID_REGEX", () => {
  it("accepts valid alphanumeric, hyphenated, and underscored user IDs", () => {
    const validIds = ["user-123", "User_456", "abc", "a".repeat(64)];
    for (const sub of validIds) {
      expect(USER_ID_REGEX.test(sub)).toBe(true);
      const result = jwtClaimsSchema.safeParse({ sub });
      expect(result.success).toBe(true);
    }
  });

  it("rejects path traversal attempts in sub", () => {
    const malicious = [
      "user/../../etc",
      "../root",
      "user\\admin",
      "user/123",
      "user%2e%2e",
    ];
    for (const sub of malicious) {
      expect(USER_ID_REGEX.test(sub)).toBe(false);
      const result = jwtClaimsSchema.safeParse({ sub });
      expect(result.success).toBe(false);
    }
  });

  it("rejects special characters and command injection in sub", () => {
    const invalid = [
      "user;rm -rf",
      "user`whoami`",
      "user@domain.com",
      "user$var",
      "user*admin",
    ];
    for (const sub of invalid) {
      expect(USER_ID_REGEX.test(sub)).toBe(false);
      const result = jwtClaimsSchema.safeParse({ sub });
      expect(result.success).toBe(false);
    }
  });

  it("rejects sub exceeding 64 characters", () => {
    const tooLong = "a".repeat(65);
    expect(USER_ID_REGEX.test(tooLong)).toBe(false);
    const result = jwtClaimsSchema.safeParse({ sub: tooLong });
    expect(result.success).toBe(false);
  });

  it("rejects empty sub or missing claims", () => {
    expect(jwtClaimsSchema.safeParse({ sub: "" }).success).toBe(false);
    expect(jwtClaimsSchema.safeParse({}).success).toBe(false);
    expect(jwtClaimsSchema.safeParse(null).success).toBe(false);
  });
});
