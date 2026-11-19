import {
  GetObjectCommand,
  CopyObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import type { S3Client } from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getS3Client } from "../clients/s3.client";

export interface IStorageService {
  createPresignedUpload(
    bucket: string,
    key: string,
    contentType: string,
    maxSizeBytes?: number,
    expiresInSeconds?: number
  ): Promise<{ url: string; fields: Record<string, string> }>;

  readHeaderBytes(bucket: string, key: string, range?: string): Promise<Uint8Array>;

  copyObject(
    sourceBucket: string,
    sourceKey: string,
    destBucket: string,
    destKey: string,
    contentType: string
  ): Promise<void>;

  deleteObject(bucket: string, key: string): Promise<void>;

  createPresignedGetUrl(
    bucket: string,
    key: string,
    expiresInSeconds?: number
  ): Promise<string>;

  createPresignedDownloadUrl(
    bucket: string,
    key: string,
    filename: string,
    expiresInSeconds?: number
  ): Promise<string>;
}

export class S3StorageService implements IStorageService {
  private readonly client: S3Client;

  constructor(client?: S3Client) {
    this.client = client ?? getS3Client();
  }

  async createPresignedUpload(
    bucket: string,
    key: string,
    contentType: string,
    maxSizeBytes = 15 * 1024 * 1024,
    expiresInSeconds = 300
  ): Promise<{ url: string; fields: Record<string, string> }> {
    const { url, fields } = await createPresignedPost(this.client, {
      Bucket: bucket,
      Key: key,
      Expires: expiresInSeconds,
      Conditions: [
        ["content-length-range", 1, maxSizeBytes],
        ["eq", "$Content-Type", contentType],
      ],
      Fields: {
        "Content-Type": contentType,
      },
    });

    return { url, fields };
  }

  async readHeaderBytes(
    bucket: string,
    key: string,
    range = "bytes=0-15"
  ): Promise<Uint8Array> {
    const resp = await this.client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: key,
        Range: range,
      })
    );

    if (!resp.Body) {
      return new Uint8Array();
    }
    return resp.Body.transformToByteArray();
  }

  async copyObject(
    sourceBucket: string,
    sourceKey: string,
    destBucket: string,
    destKey: string,
    contentType: string
  ): Promise<void> {
    const encodedCopySource = `${sourceBucket}/${encodeURIComponent(sourceKey).replace(/%2F/g, "/")}`;

    await this.client.send(
      new CopyObjectCommand({
        Bucket: destBucket,
        Key: destKey,
        CopySource: encodedCopySource,
        ContentType: contentType,
        MetadataDirective: "REPLACE",
      })
    );
  }

  async deleteObject(bucket: string, key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      })
    );
  }

  async createPresignedGetUrl(
    bucket: string,
    key: string,
    expiresInSeconds = 900
  ): Promise<string> {
    return getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
      { expiresIn: expiresInSeconds }
    );
  }

  async createPresignedDownloadUrl(
    bucket: string,
    key: string,
    filename: string,
    expiresInSeconds = 900
  ): Promise<string> {
    return getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: bucket,
        Key: key,
        ResponseContentDisposition: `attachment; filename="${filename}"`,
      }),
      { expiresIn: expiresInSeconds }
    );
  }
}
