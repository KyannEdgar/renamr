import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

let ddbDocClientInstance: DynamoDBDocumentClient | null = null;

export function getDynamoDbDocClient(): DynamoDBDocumentClient {
  if (!ddbDocClientInstance) {
    const rawClient = new DynamoDBClient({});
    ddbDocClientInstance = DynamoDBDocumentClient.from(rawClient, {
      marshallOptions: {
        removeUndefinedValues: true,
      },
    });
  }
  return ddbDocClientInstance;
}

export function setDynamoDbDocClient(client: DynamoDBDocumentClient | null): void {
  ddbDocClientInstance = client;
}

export function resetDynamoDbDocClient(): void {
  ddbDocClientInstance = null;
}
