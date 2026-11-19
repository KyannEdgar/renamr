import { describe, it, expect } from "vitest";
import { s3EventNotificationSchema } from "../../../src/schemas/sqs.schema";

describe("sqs.schema", () => {
  it("validates standard S3 event notification payload", () => {
    const payload = {
      Records: [
        {
          s3: {
            bucket: { name: "input-bucket" },
            object: { key: "user-123/01ARZ3NDEKTSV4RRFFQ69G5FAV.jpg" },
          },
        },
      ],
    };
    const result = s3EventNotificationSchema.safeParse(payload);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.Records?.[0]?.s3?.bucket?.name).toBe("input-bucket");
      expect(result.data.Records?.[0]?.s3?.object?.key).toBe(
        "user-123/01ARZ3NDEKTSV4RRFFQ69G5FAV.jpg"
      );
    }
  });

  it("validates s3:TestEvent notification", () => {
    const payload = {
      Event: "s3:TestEvent",
    };
    const result = s3EventNotificationSchema.safeParse(payload);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.Event).toBe("s3:TestEvent");
    }
  });

  it("handles empty or missing records gracefully", () => {
    const result = s3EventNotificationSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.Records).toBeUndefined();
    }
  });
});
