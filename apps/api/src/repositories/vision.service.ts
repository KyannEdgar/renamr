import { DetectLabelsCommand } from "@aws-sdk/client-rekognition";
import type { Label, RekognitionClient } from "@aws-sdk/client-rekognition";
import { getRekognitionClient } from "../clients/rekognition.client";
import { NonRetryableError } from "../domain/errors";

const UNRECOVERABLE_REKOGNITION_ERRORS = new Set([
  "InvalidImageFormatException",
  "ImageTooLargeException",
  "InvalidParameterException",
  "InvalidS3ObjectException",
]);

export interface IVisionService {
  detectLabels(
    bucket: string,
    key: string,
    maxLabels?: number,
    minConfidence?: number
  ): Promise<Label[]>;
}

export class RekognitionVisionService implements IVisionService {
  private readonly client: RekognitionClient;

  constructor(client?: RekognitionClient) {
    this.client = client ?? getRekognitionClient();
  }

  async detectLabels(
    bucket: string,
    key: string,
    maxLabels = 20,
    minConfidence = 80
  ): Promise<Label[]> {
    try {
      const response = await this.client.send(
        new DetectLabelsCommand({
          Image: { S3Object: { Bucket: bucket, Name: key } },
          MaxLabels: maxLabels,
          MinConfidence: minConfidence,
        })
      );
      return response.Labels ?? [];
    } catch (err: unknown) {
      if (err instanceof Error && UNRECOVERABLE_REKOGNITION_ERRORS.has(err.name)) {
        throw new NonRetryableError(`Rekognition rejected image: ${err.name}`, {
          originalError: err.name,
        });
      }
      throw err;
    }
  }
}
