import type {
  APIGatewayProxyEventV2WithJWTAuthorizer,
  APIGatewayProxyStructuredResultV2,
} from "aws-lambda";
import { jwtClaimsSchema } from "../schemas/auth.schema";
import {
  imagePathParamsSchema,
  listImagesQuerySchema,
} from "../schemas/params.schema";
import { MetadataService } from "../services/metadata.service";
import { jsonResponse } from "../shared/response";
import { logger } from "../shared/logger";
import { AppError, NotFoundError } from "../domain/errors";

export function createMetadataHandler(metadataService?: MetadataService) {
  const service = metadataService ?? new MetadataService();

  return async function metadataHandler(
    event: APIGatewayProxyEventV2WithJWTAuthorizer
  ): Promise<APIGatewayProxyStructuredResultV2> {
    const claims = event.requestContext?.authorizer?.jwt?.claims;
    const authResult = jwtClaimsSchema.safeParse(claims);

    if (!authResult.success) {
      return jsonResponse(401, { error: "Unauthorized" });
    }

    const userId = authResult.data.sub;
    const imageId = event.pathParameters?.imageId;
    const method = event.requestContext?.http?.method?.toUpperCase() ?? "GET";
    const log = logger.createChild({ persistentLogAttributes: { userId, imageId } });

    try {
      if (imageId) {
        const pathParamResult = imagePathParamsSchema.safeParse({ imageId });
        if (!pathParamResult.success) {
          const firstIssue = pathParamResult.error.issues[0];
          return jsonResponse(400, { error: firstIssue?.message ?? "Invalid imageId" });
        }

        if (method === "DELETE") {
          await service.deleteImage(userId, imageId);
          return jsonResponse(200, { message: "Image deleted successfully", imageId });
        }

        const item = await service.getImage(userId, imageId);
        return jsonResponse(200, { item });
      }

      const queryResult = listImagesQuerySchema.safeParse(
        event.queryStringParameters ?? {}
      );
      if (!queryResult.success) {
        const firstIssue = queryResult.error.issues[0];
        return jsonResponse(400, { error: firstIssue?.message ?? "Invalid query parameters" });
      }

      const items = await service.listImages(userId, queryResult.data.limit);
      return jsonResponse(200, { items });
    } catch (err) {
      if (err instanceof NotFoundError) {
        return jsonResponse(404, { error: err.message });
      }
      if (err instanceof AppError) {
        return jsonResponse(err.statusCode, { error: err.message });
      }
      log.error("Failed to fetch image metadata", { err });
      return jsonResponse(500, { error: "Internal server error" });
    }
  };
}

export const metadataHandler = createMetadataHandler();
