import { describe, it, expect } from "vitest";
import { jsonResponse } from "../../../src/shared/response";

describe("jsonResponse helper", () => {
  it("formats standard 200 response with Content-Type header and JSON body", () => {
    const res = jsonResponse(200, { key: "value", count: 42 });
    expect(res.statusCode).toBe(200);
    expect(res.headers).toEqual({ "Content-Type": "application/json" });
    expect(res.body).toBe(JSON.stringify({ key: "value", count: 42 }));
  });

  it("formats 404 error response", () => {
    const res = jsonResponse(404, { error: "Not found" });
    expect(res.statusCode).toBe(404);
    expect(JSON.parse(res.body ?? "{}")).toEqual({ error: "Not found" });
  });
});
