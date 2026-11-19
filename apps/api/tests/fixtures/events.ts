import type {
  APIGatewayProxyEventV2WithJWTAuthorizer,
  SQSEvent,
  SQSRecord,
} from "aws-lambda";

export function createApiGatewayEvent(options?: {
  userId?: string;
  body?: unknown;
  pathParameters?: Record<string, string>;
  queryStringParameters?: Record<string, string>;
  method?: string;
  path?: string;
}): APIGatewayProxyEventV2WithJWTAuthorizer {
  const userId = options?.userId ?? "user-123";

  return {
    version: "2.0",
    routeKey: `${options?.method ?? "GET"} ${options?.path ?? "/images"}`,
    rawPath: options?.path ?? "/images",
    rawQueryString: "",
    headers: {
      authorization: "Bearer mock-token",
      "content-type": "application/json",
    },
    queryStringParameters: options?.queryStringParameters,
    pathParameters: options?.pathParameters,
    requestContext: {
      accountId: "123456789012",
      apiId: "mockapi",
      domainName: "mockapi.execute-api.ap-southeast-1.amazonaws.com",
      domainPrefix: "mockapi",
      http: {
        method: options?.method ?? "GET",
        path: options?.path ?? "/images",
        protocol: "HTTP/1.1",
        sourceIp: "127.0.0.1",
        userAgent: "vitest-agent",
      },
      requestId: "mock-request-id",
      routeKey: `${options?.method ?? "GET"} ${options?.path ?? "/images"}`,
      stage: "dev",
      time: "01/Jan/2026:00:00:00 +0000",
      timeEpoch: 1767225600000,
      authorizer: (options?.userId === undefined && options?.userId === null
        ? undefined
        : {
            jwt: {
              claims: {
                sub: userId,
                iss: "https://cognito-idp.ap-southeast-1.amazonaws.com/mock",
              },
              scopes: [],
            },
          }) as any,
    },
    body: options?.body !== undefined
      ? typeof options.body === "string"
        ? options.body
        : JSON.stringify(options.body)
      : undefined,
    isBase64Encoded: false,
  };
}

export function createSqsEvent(
  records: Array<{
    bucket: string;
    key: string;
    messageId?: string;
  }>
): SQSEvent {
  const sqsRecords: SQSRecord[] = records.map((rec, idx) => {
    const messageId = rec.messageId ?? `msg-${idx + 1}`;
    const s3Payload = {
      Records: [
        {
          s3: {
            bucket: { name: rec.bucket },
            object: { key: rec.key },
          },
        },
      ],
    };

    return {
      messageId,
      receiptHandle: `handle-${messageId}`,
      body: JSON.stringify(s3Payload),
      attributes: {
        ApproximateReceiveCount: "1",
        SentTimestamp: "1767225600000",
        SenderId: "mock-sender",
        ApproximateFirstReceiveTimestamp: "1767225600000",
      },
      messageAttributes: {},
      md5OfBody: "mock-md5",
      eventSource: "aws:sqs",
      eventSourceARN: "arn:aws:sqs:ap-southeast-1:123456789012:processing-queue",
      awsRegion: "ap-southeast-1",
    };
  });

  return {
    Records: sqsRecords,
  };
}

export function createSqsTestEvent(messageId = "test-msg-1"): SQSEvent {
  return {
    Records: [
      {
        messageId,
        receiptHandle: "test-handle",
        body: JSON.stringify({ Event: "s3:TestEvent" }),
        attributes: {
          ApproximateReceiveCount: "1",
          SentTimestamp: "1767225600000",
          SenderId: "mock-sender",
          ApproximateFirstReceiveTimestamp: "1767225600000",
        },
        messageAttributes: {},
        md5OfBody: "mock-md5",
        eventSource: "aws:sqs",
        eventSourceARN: "arn:aws:sqs:ap-southeast-1:123456789012:processing-queue",
        awsRegion: "ap-southeast-1",
      },
    ],
  };
}
