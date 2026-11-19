import { describe, it, expect, beforeEach } from "vitest";
import {
  getS3Client,
  setS3Client,
  resetS3Client,
} from "../../../src/clients/s3.client";
import {
  getDynamoDbDocClient,
  setDynamoDbDocClient,
  resetDynamoDbDocClient,
} from "../../../src/clients/dynamodb.client";
import {
  getRekognitionClient,
  setRekognitionClient,
  resetRekognitionClient,
} from "../../../src/clients/rekognition.client";
import { S3Client } from "@aws-sdk/client-s3";
import { RekognitionClient } from "@aws-sdk/client-rekognition";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

describe("Client Singletons & Testing Hooks", () => {
  beforeEach(() => {
    resetS3Client();
    resetDynamoDbDocClient();
    resetRekognitionClient();
  });

  describe("S3Client", () => {
    it("returns singleton instance on subsequent calls", () => {
      const client1 = getS3Client();
      const client2 = getS3Client();
      expect(client1).toBe(client2);
      expect(client1).toBeInstanceOf(S3Client);
    });

    it("allows overriding and resetting singleton instance", () => {
      const custom = new S3Client({});
      setS3Client(custom);
      expect(getS3Client()).toBe(custom);

      resetS3Client();
      expect(getS3Client()).not.toBe(custom);
    });
  });

  describe("DynamoDBDocumentClient", () => {
    it("returns singleton instance on subsequent calls", () => {
      const client1 = getDynamoDbDocClient();
      const client2 = getDynamoDbDocClient();
      expect(client1).toBe(client2);
      expect(client1).toBeInstanceOf(DynamoDBDocumentClient);
    });

    it("allows overriding and resetting singleton instance", () => {
      const custom = DynamoDBDocumentClient.from(new S3Client({}) as any);
      setDynamoDbDocClient(custom);
      expect(getDynamoDbDocClient()).toBe(custom);

      resetDynamoDbDocClient();
      expect(getDynamoDbDocClient()).not.toBe(custom);
    });
  });

  describe("RekognitionClient", () => {
    it("returns singleton instance on subsequent calls", () => {
      const client1 = getRekognitionClient();
      const client2 = getRekognitionClient();
      expect(client1).toBe(client2);
      expect(client1).toBeInstanceOf(RekognitionClient);
    });

    it("allows overriding and resetting singleton instance", () => {
      const custom = new RekognitionClient({});
      setRekognitionClient(custom);
      expect(getRekognitionClient()).toBe(custom);

      resetRekognitionClient();
      expect(getRekognitionClient()).not.toBe(custom);
    });
  });
});
