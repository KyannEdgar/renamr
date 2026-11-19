import type { SQSBatchItemFailure, SQSBatchResponse, SQSEvent } from "aws-lambda";
import { s3EventNotificationSchema } from "../schemas/sqs.schema";
import { ProcessingService } from "../services/processing.service";
import { logger } from "../shared/logger";

export function createProcessorHandler(processingService?: ProcessingService) {
  const service = processingService ?? new ProcessingService();

  return async function processorHandler(event: SQSEvent): Promise<SQSBatchResponse> {
    const batchItemFailures: SQSBatchItemFailure[] = [];

    for (const sqsRecord of event.Records) {
      try {
        let rawPayload: unknown;
        try {
          rawPayload = JSON.parse(sqsRecord.body);
        } catch {
          logger.warn("Malformed JSON in SQS record body; skipping non-retryable", {
            messageId: sqsRecord.messageId,
          });
          continue;
        }

        const parseResult = s3EventNotificationSchema.safeParse(rawPayload);
        if (!parseResult.success) {
          logger.warn("Unexpected schema in SQS payload; skipping non-retryable", {
            messageId: sqsRecord.messageId,
          });
          continue;
        }

        const payload = parseResult.data;

        // Ignore the initial s3:TestEvent sent when S3 bucket notifications are configured
        if (payload.Event === "s3:TestEvent" || !Array.isArray(payload.Records)) {
          logger.info("Ignoring non-S3-record notification", {
            messageId: sqsRecord.messageId,
          });
          continue;
        }

        for (const s3Record of payload.Records) {
          const bucket = s3Record.s3?.bucket?.name;
          const key = s3Record.s3?.object?.key;
          if (!bucket || !key) continue;
          await service.processS3Object(bucket, key);
        }
      } catch (err) {
        logger.error("SQS message failed; reporting batch item failure", {
          messageId: sqsRecord.messageId,
          err,
        });
        batchItemFailures.push({ itemIdentifier: sqsRecord.messageId });
      }
    }

    return { batchItemFailures };
  };
}

export const processorHandler = createProcessorHandler();
