import type { APIGatewayProxyEventV2WithJWTAuthorizer, APIGatewayProxyResultV2 } from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { S3Client } from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { ulid } from "ulid";
import { logger } from "../shared/logger";

const s3 = new S3Client({});
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const TABLE_NAME = process.env.IMAGES_TABLE_NAME ?? "";
const INPUT_BUCKET = process.env.INPUT_BUCKET_NAME ?? "";
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB Rekognition S3 limit

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
};

interface UploadRequestBody {
  filename?: unknown;
  contentType?: unknown;
}

function jsonResponse(statusCode: number, body: Record<string, unknown>): APIGatewayProxyResultV2 {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export async function handler(
  event: APIGatewayProxyEventV2WithJWTAuthorizer
): Promise<APIGatewayProxyResultV2> {
  const userId = event.requestContext.authorizer?.jwt?.claims?.sub;
  if (typeof userId !== "string" || !userId) {
    return jsonResponse(401, { error: "Unauthorized" });
  }

  let body: UploadRequestBody;
  try {
    body = event.body ? (JSON.parse(event.body) as UploadRequestBody) : {};
  } catch {
    return jsonResponse(400, { error: "Invalid JSON request body" });
  }

  const filename = typeof body.filename === "string" ? body.filename.trim() : "";
  const contentType = typeof body.contentType === "string" ? body.contentType.trim() : "";
  const extension = ALLOWED_TYPES[contentType];

  if (!filename || filename.length > 255) {
    return jsonResponse(400, { error: "filename is required (max 255 characters)" });
  }
  if (!extension) {
    return jsonResponse(400, { error: "contentType must be image/jpeg or image/png" });
  }

  const imageId = ulid();
  const key = `${userId}/${imageId}.${extension}`;
  const now = new Date().toISOString();
  const log = logger.createChild({ persistentLogAttributes: { userId, imageId } });

  try {
    await ddb.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          userId,
          imageId,
          status: "PENDING",
          originalFilename: filename,
          createdAt: now,
          updatedAt: now,
        },
        ConditionExpression: "attribute_not_exists(imageId)",
      })
    );

    const { url, fields } = await createPresignedPost(s3, {
      Bucket: INPUT_BUCKET,
      Key: key,
      Expires: 300,
      Conditions: [
        ["content-length-range", 1, MAX_FILE_SIZE_BYTES],
        ["eq", "$Content-Type", contentType],
      ],
      Fields: {
        "Content-Type": contentType,
      },
    });

    log.info("Issued presigned upload policy", { key, contentType });

    return jsonResponse(201, {
      imageId,
      uploadUrl: url,
      fields,
    });
  } catch (err) {
    log.error("Failed to create upload URL", { err });
    return jsonResponse(500, { error: "Internal server error" });
  }
}
