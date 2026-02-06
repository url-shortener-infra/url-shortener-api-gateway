const axios = require("axios");
const ProxyPort = require("../../../../domain/ports/output/ProxyPort");
const services = require("../../../config/services");

const CORRELATION_ID_HEADER = "x-correlation-id";

class HttpProxyAdapter extends ProxyPort {
  constructor() {
    super();

    this.shortenerClient = axios.create({
      baseURL: services.shortener.url,
      timeout: services.shortener.timeout,
    });

    this.redirectClient = axios.create({
      baseURL: services.redirect.url,
      timeout: services.redirect.timeout,
    });
  }

  buildHeaders(correlationId) {
    const headers = {};
    if (correlationId) {
      headers[CORRELATION_ID_HEADER] = correlationId;
    }
    return headers;
  }

  async createShortUrl(data, correlationId) {
    try {
      const response = await this.shortenerClient.post("/v1/shorten", data, {
        headers: this.buildHeaders(correlationId),
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        throw {
          status: error.response.status,
          data: error.response.data,
        };
      }
      throw {
        status: 503,
        data: { success: false, error: "Shortener service unavailable" },
      };
    }
  }

  async getOriginalUrl(shortCode, correlationId) {
    try {
      const response = await this.redirectClient.get(`/${shortCode}`, {
        headers: this.buildHeaders(correlationId),
        maxRedirects: 0,
        validateStatus: (status) => status >= 200 && status < 400,
      });
      return {
        status: response.status,
        location: response.headers.location || null,
        data: response.data,
      };
    } catch (error) {
      if (error.response) {
        if (error.response.status === 302 || error.response.status === 301) {
          return {
            status: error.response.status,
            location: error.response.headers.location,
          };
        }
        throw {
          status: error.response.status,
          data: error.response.data,
        };
      }
      throw {
        status: 503,
        data: { success: false, error: "Redirect service unavailable" },
      };
    }
  }

  async getUrlStats(shortCode, correlationId) {
    try {
      const response = await this.redirectClient.get(`/stats/${shortCode}`, {
        headers: this.buildHeaders(correlationId),
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        throw {
          status: error.response.status,
          data: error.response.data,
        };
      }
      throw {
        status: 503,
        data: { success: false, error: "Service unavailable" },
      };
    }
  }

  async checkServicesHealth(correlationId) {
    const results = {
      shortener: { status: "unknown" },
      redirect: { status: "unknown" },
    };

    try {
      await this.shortenerClient.get(services.shortener.healthPath, {
        headers: this.buildHeaders(correlationId),
      });
      results.shortener = { status: "healthy" };
    } catch {
      results.shortener = { status: "unhealthy" };
    }

    try {
      await this.redirectClient.get(services.redirect.healthPath, {
        headers: this.buildHeaders(correlationId),
      });
      results.redirect = { status: "healthy" };
    } catch {
      results.redirect = { status: "unhealthy" };
    }

    return results;
  }
}

module.exports = HttpProxyAdapter;
