const axios = require("axios");
const ProxyService = require("../../src/services/ProxyService");

jest.mock("axios");

describe("ProxyService", () => {
  let proxyService;
  let mockShortenerClient;
  let mockRedirectClient;

  beforeEach(() => {
    mockShortenerClient = {
      post: jest.fn(),
      get: jest.fn(),
      delete: jest.fn(),
    };

    mockRedirectClient = {
      get: jest.fn(),
    };

    axios.create
      .mockReturnValueOnce(mockShortenerClient)
      .mockReturnValueOnce(mockRedirectClient);

    proxyService = new ProxyService();
  });

  describe("buildHeaders", () => {
    it("should return empty object when correlationId is not provided", () => {
      const headers = proxyService.buildHeaders();

      expect(headers).toEqual({});
    });

    it("should return header with correlation ID when provided", () => {
      const correlationId = "test-correlation-id";
      const headers = proxyService.buildHeaders(correlationId);

      expect(headers).toEqual({
        "x-correlation-id": correlationId,
      });
    });
  });

  describe("createShortUrl", () => {
    it("should create short URL successfully", async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            shortCode: "abc123",
            shortUrl: "http://localhost:3000/abc123",
          },
        },
      };
      mockShortenerClient.post.mockResolvedValue(mockResponse);

      const result = await proxyService.createShortUrl(
        { url: "https://example.com" },
        "correlation-id",
      );

      expect(result).toEqual(mockResponse.data);
      expect(mockShortenerClient.post).toHaveBeenCalledWith(
        "/v1/shorten",
        { url: "https://example.com" },
        { headers: { "x-correlation-id": "correlation-id" } },
      );
    });

    it("should throw error when service returns error", async () => {
      mockShortenerClient.post.mockRejectedValue({
        response: {
          status: 400,
          data: { success: false, error: "Invalid URL" },
        },
      });

      await expect(
        proxyService.createShortUrl({ url: "invalid" }),
      ).rejects.toEqual({
        status: 400,
        data: { success: false, error: "Invalid URL" },
      });
    });

    it("should return 503 when service is unavailable", async () => {
      mockShortenerClient.post.mockRejectedValue(new Error("Network error"));

      await expect(
        proxyService.createShortUrl({ url: "https://example.com" }),
      ).rejects.toEqual({
        status: 503,
        data: { success: false, error: "Shortener service unavailable" },
      });
    });
  });

  describe("getOriginalUrl", () => {
    it("should return redirect when URL is found", async () => {
      mockRedirectClient.get.mockRejectedValue({
        response: {
          status: 302,
          headers: { location: "https://example.com" },
        },
      });

      const result = await proxyService.getOriginalUrl(
        "abc123",
        "correlation-id",
      );

      expect(result).toEqual({
        status: 302,
        location: "https://example.com",
      });
    });

    it("should throw error when URL is not found", async () => {
      mockRedirectClient.get.mockRejectedValue({
        response: {
          status: 404,
          data: { success: false, error: "URL not found" },
        },
      });

      await expect(proxyService.getOriginalUrl("nonexistent")).rejects.toEqual({
        status: 404,
        data: { success: false, error: "URL not found" },
      });
    });

    it("should return 503 when service is unavailable", async () => {
      mockRedirectClient.get.mockRejectedValue(new Error("Network error"));

      await expect(proxyService.getOriginalUrl("abc123")).rejects.toEqual({
        status: 503,
        data: { success: false, error: "Redirect service unavailable" },
      });
    });
  });

  describe("getUrlStats", () => {
    it("should return statistics when URL is found", async () => {
      const mockStats = {
        shortCode: "abc123",
        clickCount: 10,
      };
      mockRedirectClient.get.mockResolvedValue({ data: mockStats });

      const result = await proxyService.getUrlStats("abc123", "correlation-id");

      expect(result).toEqual(mockStats);
      expect(mockRedirectClient.get).toHaveBeenCalledWith("/stats/abc123", {
        headers: { "x-correlation-id": "correlation-id" },
      });
    });

    it("should throw error when URL is not found", async () => {
      mockRedirectClient.get.mockRejectedValue({
        response: {
          status: 404,
          data: { success: false, error: "URL not found" },
        },
      });

      await expect(proxyService.getUrlStats("nonexistent")).rejects.toEqual({
        status: 404,
        data: { success: false, error: "URL not found" },
      });
    });
  });

  describe("checkServicesHealth", () => {
    it("should return healthy when both services respond", async () => {
      mockShortenerClient.get.mockResolvedValue({
        data: { status: "healthy" },
      });
      mockRedirectClient.get.mockResolvedValue({ data: { status: "healthy" } });

      const result = await proxyService.checkServicesHealth();

      expect(result).toEqual({
        shortener: { status: "healthy" },
        redirect: { status: "healthy" },
      });
    });

    it("should return unhealthy when shortener does not respond", async () => {
      mockShortenerClient.get.mockRejectedValue(
        new Error("Connection refused"),
      );
      mockRedirectClient.get.mockResolvedValue({ data: { status: "healthy" } });

      const result = await proxyService.checkServicesHealth();

      expect(result).toEqual({
        shortener: { status: "unhealthy" },
        redirect: { status: "healthy" },
      });
    });

    it("should return unhealthy when redirect does not respond", async () => {
      mockShortenerClient.get.mockResolvedValue({
        data: { status: "healthy" },
      });
      mockRedirectClient.get.mockRejectedValue(new Error("Connection refused"));

      const result = await proxyService.checkServicesHealth();

      expect(result).toEqual({
        shortener: { status: "healthy" },
        redirect: { status: "unhealthy" },
      });
    });
  });
});
