import { describe, it, expect, beforeEach } from "vitest";
import { mockClient } from "aws-sdk-client-mock";
import {
  DynamoDBDocumentClient,
  PutCommand,
  UpdateCommand,
  GetCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoImageRepository } from "../../../src/repositories/image.repository";
import { MOCK_COMPLETED_ITEM } from "../../fixtures/items";

describe("DynamoImageRepository", () => {
  const ddbMock = mockClient(DynamoDBDocumentClient);
  let repo: DynamoImageRepository;

  beforeEach(() => {
    ddbMock.reset();
    const docClient = DynamoDBDocumentClient.from(new DynamoDBClient({}));
    repo = new DynamoImageRepository(docClient, "test-images-table");
  });

  it("creates pending image with condition attribute_not_exists", async () => {
    ddbMock.on(PutCommand).resolves({});

    await repo.createPendingImage({
      userId: "user-123",
      imageId: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
      originalFilename: "dog.jpg",
    });

    expect(ddbMock.calls()).toHaveLength(1);
    const putInput = ddbMock.call(0).args[0].input as any;
    expect(putInput.TableName).toBe("test-images-table");
    expect(putInput.Item.userId).toBe("user-123");
    expect(putInput.Item.status).toBe("PENDING");
    expect(putInput.ConditionExpression).toBe("attribute_not_exists(imageId)");
  });

  it("acquires processing lock atomically and returns true", async () => {
    ddbMock.on(UpdateCommand).resolves({});

    const acquired = await repo.acquireProcessingLock("user-123", "01ARZ3NDEKTSV4RRFFQ69G5FAV");
    expect(acquired).toBe(true);

    const updateInput = ddbMock.call(0).args[0].input as any;
    expect(updateInput.ConditionExpression).toBe(
      "attribute_exists(userId) AND #status = :pending"
    );
  });

  it("returns false on ConditionalCheckFailedException when acquiring lock", async () => {
    const condError = new Error("Condition not met");
    condError.name = "ConditionalCheckFailedException";
    ddbMock.on(UpdateCommand).rejects(condError);

    const acquired = await repo.acquireProcessingLock("user-123", "01ARZ3NDEKTSV4RRFFQ69G5FAV");
    expect(acquired).toBe(false);
  });

  it("rethrows unexpected DynamoDB error when acquiring lock", async () => {
    ddbMock.on(UpdateCommand).rejects(new Error("ProvisionedThroughputExceededException"));

    await expect(
      repo.acquireProcessingLock("user-123", "01ARZ3NDEKTSV4RRFFQ69G5FAV")
    ).rejects.toThrow("ProvisionedThroughputExceededException");
  });

  it("releases processing lock back to PENDING", async () => {
    ddbMock.on(UpdateCommand).resolves({});

    await repo.releaseProcessingLock("user-123", "01ARZ3NDEKTSV4RRFFQ69G5FAV");
    expect(ddbMock.calls()).toHaveLength(1);
  });

  it("marks image as COMPLETED with metadata", async () => {
    ddbMock.on(UpdateCommand).resolves({});

    await repo.markCompleted(
      "user-123",
      "01ARZ3NDEKTSV4RRFFQ69G5FAV",
      "user-123/01ARZ3NDEKTSV4RRFFQ69G5FAV.jpg",
      "dog.jpg",
      [{ name: "Dog", confidence: 99.0 }]
    );

    const updateInput = ddbMock.call(0).args[0].input as any;
    expect(updateInput.ExpressionAttributeValues[":completed"]).toBe("COMPLETED");
  });

  it("marks image as FAILED with error reason", async () => {
    ddbMock.on(UpdateCommand).resolves({});

    await repo.markFailed("user-123", "01ARZ3NDEKTSV4RRFFQ69G5FAV", "Corrupt binary");

    const updateInput = ddbMock.call(0).args[0].input as any;
    expect(updateInput.ExpressionAttributeValues[":failed"]).toBe("FAILED");
    expect(updateInput.ExpressionAttributeValues[":reason"]).toBe("Corrupt binary");
  });

  it("gets image by userId and imageId", async () => {
    ddbMock.on(GetCommand).resolves({ Item: MOCK_COMPLETED_ITEM });

    const item = await repo.getImage("user-123", "01ARZ3NDEKTSV4RRFFQ69G5FAV");
    expect(item).toEqual(MOCK_COMPLETED_ITEM);
  });

  it("returns null if image is not found", async () => {
    ddbMock.on(GetCommand).resolves({});

    const item = await repo.getImage("user-123", "nonexistent");
    expect(item).toBeNull();
  });

  it("lists images for user in descending order", async () => {
    ddbMock.on(QueryCommand).resolves({ Items: [MOCK_COMPLETED_ITEM] });

    const items = await repo.listImages("user-123", 10);
    expect(items).toHaveLength(1);

    const queryInput = ddbMock.call(0).args[0].input as any;
    expect(queryInput.ScanIndexForward).toBe(false);
    expect(queryInput.Limit).toBe(10);
  });
});
