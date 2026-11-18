import type { SQSBatchItemFailure, SQSBatchResponse, SQSEvent, S3Event } from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { DetectLabelsCommand, RekognitionClient } from "@aws-sdk/client-rekognition";
import { buildFilenameFromLabels } from "../shared/labelNaming";
import { detectImageType } from "../shared/magicBytes";
import { logger } from "../shared/logger";

const s3 = new S3Client({});
const rekognition = new RekognitionClient({});
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const TABLE_NAME = process.env.IMAGES_TABLE_NAME ?? "";
const OUTPUT_BUCKET = process.env.OUTPUT_BUCKET_NAME ?? "";

const UNRECOVERABLE_REKOGNITION_ERRORS = new Set([
  "InvalidImageFormatException",
  "ImageTooLargeException",
  "InvalidParameterException",
  "InvalidS3ObjectException",
]);

class NonRetryableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NonRetryableError";
  }
}

function parseObjectKey(rawKey: string): { key: string; userId: string; imageId: string } | null {
  const key = decodeURIComponent(rawKey.replace(/\+/g, " "));
  const parts = key.split("/");
  if (parts.length !== 2) return null;

  const userId = parts[0];
  const filePart = parts[1];
  if (!userId || !filePart) return null;

  const dotIndex = filePart.lastIndexOf(".");
  const imageId = dotIndex > 0 ? filePart.slice(0, dotIndex) : filePart;
  if (!imageId) return null;

  return { key, userId, imageId };
}

async function acquireProcessingLock(userId: string, imageId: string): Promise<boolean> {
  try {
    await ddb.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { userId, imageId },
        UpdateExpression: "SET #status = :processing, updatedAt = :now",
        ConditionExpression: "attribute_exists(userId) AND #status = :pending",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: {
          ":processing": "PROCESSING",
          ":pending": "PENDING",
          ":now": new Date().toISOString(),
        },
      })
    );
    return true;
  } catch (err: unknown) {
    if (err instanceof Error && err.name === "ConditionalCheckFailedException") {
      return false;
    }
    throw err;
  }
}

async function releaseProcessingLock(userId: string, imageId: string): Promise<void> {
  try {
    await ddb.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { userId, imageId },
        UpdateExpression: "SET #status = :pending, updatedAt = :now",
        ConditionExpression: "#status = :processing",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: {
          ":pending": "PENDING",
          ":processing": "PROCESSING",
          ":now": new Date().toISOString(),
        },
      })
    );
  } catch (rollbackErr) {
    logger.error("Failed to roll back PROCESSING lock", { userId, imageId, rollbackErr });
  }
}

async function markFailed(userId: string, imageId: string, errorReason: string): Promise<void> {
  await ddb.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { userId, imageId },
      UpdateExpression: "SET #status = :failed, errorReason = :reason, updatedAt = :now",
      ExpressionAttributeNames: { "#status": "status" },
      ExpressionAttributeValues: {
        ":failed": "FAILED",
        ":reason": errorReason,
        ":now": new Date().toISOString(),
      },
    })
  );
}

async function processS3Object(inputBucket: string, rawKey: string): Promise<void> {
  const parsed = parseObjectKey(rawKey);
  if (!parsed) {
    logger.warn("Skipping object with unexpected key format", { rawKey });
    return;
  }

  const { key, userId, imageId } = parsed;
  const log = logger.createChild({ persistentLogAttributes: { userId, imageId } });

  const lockAcquired = await acquireProcessingLock(userId, imageId);
  if (!lockAcquired) {
    log.info("Skipping duplicate delivery or missing PENDING metadata record", { key });
    return;
  }

  try {
    // 1. Validate JPEG/PNG magic bytes using a 16-byte range read
    const headerResp = await s3.send(
      new GetObjectCommand({
        Bucket: inputBucket,
        Key: key,
        Range: "bytes=0-15",
      })
    );
    const headerBytes = headerResp.Body
      ? await headerResp.Body.transformToByteArray()
      : new Uint8Array();
    const detected = detectImageType(headerBytes);

    if (!detected.valid) {
      throw new NonRetryableError("Unsupported or invalid image binary (JPEG/PNG required)");
    }

    // 2. Call Amazon Rekognition DetectLabels directly against S3
    let labelsResp;
    try {
      labelsResp = await rekognition.send(
        new DetectLabelsCommand({
          Image: { S3Object: { Bucket: inputBucket, Name: key } },
          MaxLabels: 20,
          MinConfidence: 80,
        })
      );
    } catch (err: unknown) {
      if (err instanceof Error && UNRECOVERABLE_REKOGNITION_ERRORS.has(err.name)) {
        throw new NonRetryableError(`Rekognition rejected image: ${err.name}`);
      }
      throw err;
    }

    // 3. Build sanitized filename from specific leaf labels
    const { filename, labels } = buildFilenameFromLabels(
      labelsResp.Labels ?? [],
      detected.extension
    );

    // 4. Copy to Output Bucket under immutable key and remove raw upload
    const outputKey = `${userId}/${imageId}.${detected.extension}`;
    const encodedCopySource = `${inputBucket}/${encodeURIComponent(key).replace(/%2F/g, "/")}`;

    await s3.send(
      new CopyObjectCommand({
        Bucket: OUTPUT_BUCKET,
        Key: outputKey,
        CopySource: encodedCopySource,
        ContentType: detected.mimeType,
        MetadataDirective: "REPLACE",
      })
    );

    await s3.send(new DeleteObjectCommand({ Bucket: inputBucket, Key: key }));

    // 5. Commit COMPLETED metadata to DynamoDB
    await ddb.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { userId, imageId },
        UpdateExpression:
          "SET #status = :completed, outputKey = :outputKey, generatedFilename = :filename, labels = :labels, updatedAt = :now REMOVE errorReason",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: {
          ":completed": "COMPLETED",
          ":outputKey": outputKey,
          ":filename": filename,
          ":labels": labels,
          ":now": new Date().toISOString(),
        },
      })
    );

    log.info("Image processed successfully", { outputKey, generatedFilename: filename });
  } catch (err: unknown) {
    if (err instanceof NonRetryableError) {
      log.warn("Unrecoverable processing failure; deleting raw upload", { reason: err.message });
      await s3
        .send(new DeleteObjectCommand({ Bucket: inputBucket, Key: key }))
        .catch((delErr) => log.error("Failed to delete invalid input object", { delErr }));
      await markFailed(userId, imageId, err.message);
      return;
    }

    // Transient failure: revert lock to PENDING so SQS retry can succeed
    log.error("Transient processing error; releasing lock for SQS retry", { err });
    await releaseProcessingLock(userId, imageId);
    throw err;
  }
}

export async function handler(event: SQSEvent): Promise<SQSBatchResponse> {
  const batchItemFailures: SQSBatchItemFailure[] = [];

  for (const sqsRecord of event.Records) {
    try {
      const payload = JSON.parse(sqsRecord.body) as S3Event & { Event?: string };

      // Ignore the initial s3:TestEvent sent when S3 bucket notifications are configured
      if (payload.Event === "s3:TestEvent" || !Array.isArray(payload.Records)) {
        logger.info("Ignoring non-S3-record notification", { messageId: sqsRecord.messageId });
        continue;
      }

      for (const s3Record of payload.Records) {
        const bucket = s3Record.s3?.bucket?.name;
        const key = s3Record.s3?.object?.key;
        if (!bucket || !key) continue;
        await processS3Object(bucket, key);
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
}
