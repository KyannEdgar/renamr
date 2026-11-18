import type { APIGatewayProxyEventV2WithJWTAuthorizer, APIGatewayProxyResultV2 } from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { logger } from "../shared/logger";

const s3 = new S3Client({});
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const TABLE_NAME = process.env.IMAGES_TABLE_NAME ?? "";
const OUTPUT_BUCKET = process.env.OUTPUT_BUCKET_NAME ?? "";
const SIGNED_URL_TTL_SECONDS = 900;

interface ImageRecord {
  userId: string;
  imageId: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  originalFilename: string;
  generatedFilename?: string;
  outputKey?: string;
  labels?: Array<{ name: string; confidence: number }>;
  errorReason?: string;
  createdAt: string;
  updatedAt: string;
}

function jsonResponse(statusCode: number, body: Record<string, unknown>): APIGatewayProxyResultV2 {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

function sanitizeHeaderFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_") || "image";
}

async function enrichWithUrls(item: ImageRecord) {
  if (item.status !== "COMPLETED" || !item.outputKey) {
    return item;
  }

  const downloadName = sanitizeHeaderFilename(item.generatedFilename ?? item.originalFilename);

  const [previewUrl, downloadUrl] = await Promise.all([
    getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: OUTPUT_BUCKET,
        Key: item.outputKey,
      }),
      { expiresIn: SIGNED_URL_TTL_SECONDS }
    ),
    getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: OUTPUT_BUCKET,
        Key: item.outputKey,
        ResponseContentDisposition: `attachment; filename="${downloadName}"`,
      }),
      { expiresIn: SIGNED_URL_TTL_SECONDS }
    ),
  ]);

  return {
    ...item,
    previewUrl,
    downloadUrl,
  };
}

export async function handler(
  event: APIGatewayProxyEventV2WithJWTAuthorizer
): Promise<APIGatewayProxyResultV2> {
  const userId = event.requestContext.authorizer?.jwt?.claims?.sub;
  if (typeof userId !== "string" || !userId) {
    return jsonResponse(401, { error: "Unauthorized" });
  }

  const imageId = event.pathParameters?.imageId;
  const log = logger.createChild({ persistentLogAttributes: { userId, imageId } });

  try {
    if (imageId) {
      const resp = await ddb.send(
        new GetCommand({
          TableName: TABLE_NAME,
          Key: { userId, imageId },
        })
      );

      if (!resp.Item) {
        return jsonResponse(404, { error: "Image not found" });
      }

      const enriched = await enrichWithUrls(resp.Item as ImageRecord);
      return jsonResponse(200, { item: enriched });
    }

    const resp = await ddb.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: "userId = :uid",
        ExpressionAttributeValues: { ":uid": userId },
        ScanIndexForward: false,
        Limit: 50,
      })
    );

    const rawItems = (resp.Items ?? []) as ImageRecord[];
    const items = await Promise.all(rawItems.map(enrichWithUrls));

    return jsonResponse(200, { items });
  } catch (err) {
    log.error("Failed to fetch image metadata", { err });
    return jsonResponse(500, { error: "Internal server error" });
  }
}
