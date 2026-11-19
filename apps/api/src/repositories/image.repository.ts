import {
  PutCommand,
  GetCommand,
  QueryCommand,
  UpdateCommand,
  DeleteCommand,
} from "@aws-sdk/lib-dynamodb";
import type { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { getDynamoDbDocClient } from "../clients/dynamodb.client";
import type { ImageRecord, PendingImageParams } from "../domain/models";
import type { ImageLabel } from "@image-renamer/shared";
import { logger } from "../shared/logger";

export interface IImageRepository {
  createPendingImage(params: PendingImageParams): Promise<void>;
  acquireProcessingLock(userId: string, imageId: string): Promise<boolean>;
  releaseProcessingLock(userId: string, imageId: string): Promise<void>;
  markCompleted(
    userId: string,
    imageId: string,
    outputKey: string,
    generatedFilename: string,
    labels: ImageLabel[]
  ): Promise<void>;
  markFailed(userId: string, imageId: string, errorReason: string): Promise<void>;
  getImage(userId: string, imageId: string): Promise<ImageRecord | null>;
  listImages(userId: string, limit?: number): Promise<ImageRecord[]>;
  deleteImage(userId: string, imageId: string): Promise<void>;
}

export class DynamoImageRepository implements IImageRepository {
  private readonly client: DynamoDBDocumentClient;
  private readonly tableName: string;

  constructor(client?: DynamoDBDocumentClient, tableName?: string) {
    this.client = client ?? getDynamoDbDocClient();
    this.tableName = tableName ?? process.env.IMAGES_TABLE_NAME ?? "";
  }

  async createPendingImage(params: PendingImageParams): Promise<void> {
    const now = new Date().toISOString();
    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: {
          userId: params.userId,
          imageId: params.imageId,
          status: "PENDING",
          originalFilename: params.originalFilename,
          createdAt: now,
          updatedAt: now,
        },
        ConditionExpression: "attribute_not_exists(imageId)",
      })
    );
  }

  async acquireProcessingLock(userId: string, imageId: string): Promise<boolean> {
    try {
      await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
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

  async releaseProcessingLock(userId: string, imageId: string): Promise<void> {
    try {
      await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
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

  async markCompleted(
    userId: string,
    imageId: string,
    outputKey: string,
    generatedFilename: string,
    labels: ImageLabel[]
  ): Promise<void> {
    await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { userId, imageId },
        UpdateExpression:
          "SET #status = :completed, outputKey = :outputKey, generatedFilename = :filename, labels = :labels, updatedAt = :now REMOVE errorReason",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: {
          ":completed": "COMPLETED",
          ":outputKey": outputKey,
          ":filename": generatedFilename,
          ":labels": labels,
          ":now": new Date().toISOString(),
        },
      })
    );
  }

  async markFailed(userId: string, imageId: string, errorReason: string): Promise<void> {
    await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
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

  async getImage(userId: string, imageId: string): Promise<ImageRecord | null> {
    const resp = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { userId, imageId },
      })
    );
    return (resp.Item as ImageRecord) ?? null;
  }

  async listImages(userId: string, limit = 50): Promise<ImageRecord[]> {
    const resp = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: "userId = :uid",
        ExpressionAttributeValues: { ":uid": userId },
        ScanIndexForward: false,
        Limit: limit,
      })
    );
    return (resp.Items as ImageRecord[]) ?? [];
  }

  async deleteImage(userId: string, imageId: string): Promise<void> {
    await this.client.send(
      new DeleteCommand({
        TableName: this.tableName,
        Key: { userId, imageId },
      })
    );
  }
}
