import { describe, it, expect, vi, beforeEach } from "vitest";
import { createProcessorHandler } from "../../src/handlers/processor.handler";
import { ProcessingService } from "../../src/services/processing.service";
import { createSqsEvent, createSqsTestEvent } from "../fixtures/events";

describe("processorHandler Integration", () => {
  let mockProcessingService: ProcessingService;
  let handler: ReturnType<typeof createProcessorHandler>;

  beforeEach(() => {
    mockProcessingService = {
      processS3Object: vi.fn().mockResolvedValue(undefined),
    } as unknown as ProcessingService;

    handler = createProcessorHandler(mockProcessingService);
  });

  it("ignores s3:TestEvent notifications with zero failures", async () => {
    const event = createSqsTestEvent();
    const result = await handler(event);

    expect(result.batchItemFailures).toEqual([]);
    expect(mockProcessingService.processS3Object).not.toHaveBeenCalled();
  });

  it("processes standard S3 event successfully with zero batch item failures", async () => {
    const event = createSqsEvent([
      {
        bucket: "input-bucket",
        key: "user-123/01ARZ3NDEKTSV4RRFFQ69G5FAV.jpg",
        messageId: "msg-1",
      },
    ]);

    const result = await handler(event);
    expect(result.batchItemFailures).toEqual([]);
    expect(mockProcessingService.processS3Object).toHaveBeenCalledWith(
      "input-bucket",
      "user-123/01ARZ3NDEKTSV4RRFFQ69G5FAV.jpg"
    );
  });

  it("reports batch item failure when transient error is thrown", async () => {
    vi.mocked(mockProcessingService.processS3Object).mockRejectedValueOnce(
      new Error("Temporary S3 outage")
    );

    const event = createSqsEvent([
      {
        bucket: "input-bucket",
        key: "user-123/01ARZ3NDEKTSV4RRFFQ69G5FAV.jpg",
        messageId: "fail-msg-123",
      },
    ]);

    const result = await handler(event);
    expect(result.batchItemFailures).toEqual([{ itemIdentifier: "fail-msg-123" }]);
  });

  it("handles multiple records with partial batch failure isolation", async () => {
    vi.mocked(mockProcessingService.processS3Object)
      .mockResolvedValueOnce(undefined) // Record 1 succeeds
      .mockRejectedValueOnce(new Error("Transient failure")) // Record 2 fails
      .mockResolvedValueOnce(undefined); // Record 3 succeeds

    const event = createSqsEvent([
      { bucket: "b", key: "u/1.jpg", messageId: "msg-1" },
      { bucket: "b", key: "u/2.jpg", messageId: "msg-2" },
      { bucket: "b", key: "u/3.jpg", messageId: "msg-3" },
    ]);

    const result = await handler(event);
    expect(result.batchItemFailures).toEqual([{ itemIdentifier: "msg-2" }]);
  });

  it("skips non-retryable malformed JSON in record body without reporting failure", async () => {
    const event = {
      Records: [
        {
          messageId: "corrupt-msg",
          receiptHandle: "h",
          body: "not-json{",
          attributes: {} as any,
          messageAttributes: {},
          md5OfBody: "m",
          eventSource: "aws:sqs",
          eventSourceARN: "arn",
          awsRegion: "us-east-1",
        },
      ],
    };

    const result = await handler(event);
    expect(result.batchItemFailures).toEqual([]);
  });
});
