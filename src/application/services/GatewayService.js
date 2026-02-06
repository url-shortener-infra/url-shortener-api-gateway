class GatewayService {
  constructor(proxyAdapter) {
    this.proxyAdapter = proxyAdapter;
  }

  async createShortUrl(data, correlationId) {
    return this.proxyAdapter.createShortUrl(data, correlationId);
  }

  async getOriginalUrl(shortCode, correlationId) {
    return this.proxyAdapter.getOriginalUrl(shortCode, correlationId);
  }

  async getUrlStats(shortCode, correlationId) {
    return this.proxyAdapter.getUrlStats(shortCode, correlationId);
  }

  async checkServicesHealth(correlationId) {
    return this.proxyAdapter.checkServicesHealth(correlationId);
  }

  isReservedPath(shortCode) {
    const reserved = ['health', 'api', 'info'];
    return reserved.includes(shortCode);
  }
}

module.exports = GatewayService;
