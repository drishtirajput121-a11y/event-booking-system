import { describe, expect, it, vi, beforeEach } from "vitest";
import { apiRequest, buildSearchQuery } from "./client";

describe("apiRequest", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("sends Authorization header when token is provided and returns JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ events: [] }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const data = await apiRequest("/api/events", { token: "jwt-123" });
    expect(data).toEqual({ events: [] });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/events$/),
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          Authorization: "Bearer jwt-123",
        }),
      })
    );
  });

  it("handles 204 No Content without calling response.json()", async () => {
    const jsonSpy = vi.fn();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 204,
        json: jsonSpy,
      })
    );

    const result = await apiRequest("/api/events/1", { method: "DELETE", token: "jwt-123" });
    expect(result).toBeNull();
    expect(jsonSpy).not.toHaveBeenCalled();
  });

  it("throws Error with backend message and status on error response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 409,
        json: async () => ({ error: "An event with code 'CON-001' already exists." }),
      })
    );

    await expect(
      apiRequest("/api/events", { method: "POST", body: { code: "CON-001" } })
    ).rejects.toMatchObject({
      message: "An event with code 'CON-001' already exists.",
      status: 409,
    });
  });
});

describe("buildSearchQuery", () => {
  it("omits empty filters and encodes populated ones", () => {
    const query = buildSearchQuery({
      name: "Rock",
      venue: "",
      category: "concert",
      min_price: "20",
      max_price: undefined,
      date_from: null,
      date_to: "2026-12-31",
    });
    expect(query).toBe("?name=Rock&category=concert&min_price=20&date_to=2026-12-31");
  });

  it("returns empty string when all filters are empty", () => {
    expect(buildSearchQuery({ name: "", category: "" })).toBe("");
  });
});
