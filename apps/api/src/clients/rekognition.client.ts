import { RekognitionClient } from "@aws-sdk/client-rekognition";

let rekognitionClientInstance: RekognitionClient | null = null;

export function getRekognitionClient(): RekognitionClient {
  if (!rekognitionClientInstance) {
    rekognitionClientInstance = new RekognitionClient({});
  }
  return rekognitionClientInstance;
}

export function setRekognitionClient(client: RekognitionClient | null): void {
  rekognitionClientInstance = client;
}

export function resetRekognitionClient(): void {
  rekognitionClientInstance = null;
}
