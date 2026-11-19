import type {
  APIGatewayProxyEventV2WithJWTAuthorizer,
  APIGatewayProxyStructuredResultV2,
} from "aws-lambda";
import { jwtClaimsSchema } from "../schemas/auth.schema";
import { uploadRequestSchema } from "../schemas/upload.schema";
import { UploadService } from "../services/upload.service";
import { jsonResponse } from "../shared/response";
import { logger } from "../shared/logger";
import { AppError } from "../domain/errors";

export function createUploadUrlHandler(uploadService?: UploadService) {
  const service = uploadService ?? new UploadService();

  return async function uploadUrlHandler(
    event: APIGatewayProxyEventV2WithJWTAuthorizer
  ): Promise<APIGatewayProxyStructuredResultV2> {
    const claims = event.requestContext?.authorizer?.jwt?.claims;
    const authResult = jwtClaimsSchema.safeParse(claims);

    if (!authResult.success) {
      return jsonResponse(401, { error: "Unauthorized" });
    }

    const userId = authResult.data.sub;

    let parsedBody: unknown;
    try {
      parsedBody = event.body ? JSON.parse(event.body) : {};
    } catch {
      return jsonResponse(400, { error: "Invalid JSON request body" });
    }

    const validationResult = uploadRequestSchema.safeParse(parsedBody);
    if (!validationResult.success) {
      const firstIssue = validationResult.error.issues[0];
      const errorMessage = firstIssue?.message ?? "Bad Request";
      return jsonResponse(400, { error: errorMessage });
    }

    try {
      const result = await service.createUploadUrl(userId, validationResult.data);
      return jsonResponse(201, {
        imageId: result.imageId,
        uploadUrl: result.uploadUrl,
        fields: result.fields,
      });
    } catch (err) {
      logger.error("Failed to create upload URL", { err, userId });
      if (err instanceof AppError) {
        return jsonResponse(err.statusCode, { error: err.message });
      }
      return jsonResponse(500, { error: "Internal server error" });
    }
  };
}

export const uploadUrlHandler = createUploadUrlHandler();
