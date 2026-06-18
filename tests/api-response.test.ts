import { describe, expect, test, vi } from "vitest";
import { getRequestId, jsonError, redirectWithRequestId } from "../src/lib/api-response";

describe("api response helpers", () => {
  test("reuses a valid incoming request id", () => {
    const request = new Request("http://localhost/api", {
      headers: { "x-request-id": "req_existing-123" }
    });

    expect(getRequestId(request)).toBe("req_existing-123");
  });

  test("error responses include request id without leaking internal details", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const response = jsonError(new Error("database password leaked"), {
      requestId: "req_1",
      status: 500
    });

    await expect(response.json()).resolves.toEqual({
      message: "请求处理失败，请稍后重试",
      requestId: "req_1"
    });
    expect(response.status).toBe(500);
    expect(response.headers.get("x-request-id")).toBe("req_1");
    expect(errorSpy).toHaveBeenCalledWith(expect.objectContaining({ requestId: "req_1" }));

    errorSpy.mockRestore();
  });

  test("redirect responses include request id", () => {
    const response = redirectWithRequestId("http://localhost/applications", {
      requestId: "req_redirect"
    });

    expect(response.status).toBe(307);
    expect(response.headers.get("x-request-id")).toBe("req_redirect");
  });
});
