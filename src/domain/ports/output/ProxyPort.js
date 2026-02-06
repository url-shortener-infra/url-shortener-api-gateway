class ProxyPort {
  async createShortUrl(data, correlationId) {
    throw new Error('Method not implemented');
  }

  async getOriginalUrl(shortCode, correlationId) {
    throw new Error('Method not implemented');
  }

  async getUrlStats(shortCode, correlationId) {
    throw new Error('Method not implemented');
  }

  async checkServicesHealth(correlationId) {
    throw new Error('Method not implemented');
  }
}

module.exports = ProxyPort;
