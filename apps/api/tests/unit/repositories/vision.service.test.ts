import { describe, it, expect, beforeEach } from "vitest";
import { mockClient } from "aws-sdk-client-mock";
import { RekognitionClient, DetectLabelsCommand } from "@aws-sdk/client-rekognition";
import { RekognitionVisionService } from "../../../src/repositories/vision.service";
import { NonRetryableError } from "../../../src/domain/errors";
import { HIERARCHICAL_DOG_LABELS } from "../../fixtures/rekognition";

describe("RekognitionVisionService", () => {
  const rekMock = mockClient(RekognitionClient);
  let visionService: RekognitionVisionService;

  beforeEach(() => {
    rekMock.reset();
    visionService = new RekognitionVisionService(new RekognitionClient({}));
  });

  it("detects labels from S3 object via Rekognition", async () => {
    rekMock.on(DetectLabelsCommand).resolves({
      Labels: HIERARCHICAL_DOG_LABELS,
    });

    const labels = await visionService.detectLabels("test-bucket", "test-key.jpg", 15, 85);
    expect(labels).toEqual(HIERARCHICAL_DOG_LABELS);
    expect(rekMock.calls()).toHaveLength(1);
    expect(rekMock.call(0).args[0].input).toEqual({
      Image: { S3Object: { Bucket: "test-bucket", Name: "test-key.jpg" } },
      MaxLabels: 15,
      MinConfidence: 85,
    });
  });

  it("returns empty array when Labels is undefined in response", async () => {
    rekMock.on(DetectLabelsCommand).resolves({});
    const labels = await visionService.detectLabels("test-bucket", "test-key.jpg");
    expect(labels).toEqual([]);
  });

  it("maps unrecoverable Rekognition errors to NonRetryableError", async () => {
    const unrecoverableCodes = [
      "InvalidImageFormatException",
      "ImageTooLargeException",
      "InvalidParameterException",
      "InvalidS3ObjectException",
    ];

    for (const code of unrecoverableCodes) {
      rekMock.reset();
      const err = new Error("Rekognition error");
      err.name = code;
      rekMock.on(DetectLabelsCommand).rejects(err);

      await expect(
        visionService.detectLabels("test-bucket", "test-key.jpg")
      ).rejects.toThrow(NonRetryableError);
    }
  });

  it("rethrows transient Rekognition errors", async () => {
    const transientErr = new Error("Rate exceeded");
    transientErr.name = "ProvisionedThroughputExceededException";
    rekMock.on(DetectLabelsCommand).rejectsOnce(transientErr);

    await expect(
      visionService.detectLabels("test-bucket", "test-key.jpg")
    ).rejects.toThrow("Rate exceeded");
  });
});
