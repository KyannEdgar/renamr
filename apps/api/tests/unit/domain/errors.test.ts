import { describe, it, expect } from "vitest";
import {
  AppError,
  BadRequestError,
  UnauthorizedError,
  NotFoundError,
  NonRetryableError,
  InternalServerError,
} from "../../../src/domain/errors";

describe("Domain Error Classes", () => {
  it("creates base AppError with correct defaults", () => {
    const error = new AppError("Base error");
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(AppError);
    expect(error.name).toBe("AppError");
    expect(error.message).toBe("Base error");
    expect(error.statusCode).toBe(500);
    expect(error.isOperational).toBe(true);
    expect(error.details).toBeUndefined();
  });

  it("creates BadRequestError with 400 status", () => {
    const error = new BadRequestError("Invalid payload", { field: "filename" });
    expect(error).toBeInstanceOf(AppError);
    expect(error.name).toBe("BadRequestError");
    expect(error.message).toBe("Invalid payload");
    expect(error.statusCode).toBe(400);
    expect(error.isOperational).toBe(true);
    expect(error.details).toEqual({ field: "filename" });
  });

  it("creates UnauthorizedError with 401 status", () => {
    const error = new UnauthorizedError();
    expect(error).toBeInstanceOf(AppError);
    expect(error.name).toBe("UnauthorizedError");
    expect(error.message).toBe("Unauthorized");
    expect(error.statusCode).toBe(401);
  });

  it("creates NotFoundError with 404 status", () => {
    const error = new NotFoundError("Image not found");
    expect(error).toBeInstanceOf(AppError);
    expect(error.name).toBe("NotFoundError");
    expect(error.message).toBe("Image not found");
    expect(error.statusCode).toBe(404);
  });

  it("creates NonRetryableError with 422 status", () => {
    const error = new NonRetryableError("Corrupt image header");
    expect(error).toBeInstanceOf(AppError);
    expect(error.name).toBe("NonRetryableError");
    expect(error.message).toBe("Corrupt image header");
    expect(error.statusCode).toBe(422);
  });

  it("creates InternalServerError with 500 status and isOperational=false", () => {
    const error = new InternalServerError("Database offline");
    expect(error).toBeInstanceOf(AppError);
    expect(error.name).toBe("InternalServerError");
    expect(error.message).toBe("Database offline");
    expect(error.statusCode).toBe(500);
    expect(error.isOperational).toBe(false);
  });
});
