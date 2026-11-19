import { S3Client } from "@aws-sdk/client-s3";

let s3ClientInstance: S3Client | null = null;

export function getS3Client(): S3Client {
  if (!s3ClientInstance) {
    s3ClientInstance = new S3Client({});
  }
  return s3ClientInstance;
}

export function setS3Client(client: S3Client | null): void {
  s3ClientInstance = client;
}

export function resetS3Client(): void {
  s3ClientInstance = null;
}
