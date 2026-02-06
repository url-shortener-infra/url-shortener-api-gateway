class GatewayController {
  constructor(gatewayService) {
    this.gatewayService = gatewayService;
  }

  async createShortUrl(req, res) {
    try {
      const result = await this.gatewayService.createShortUrl(req.body, req.correlationId);
      res.status(201).json(result);
    } catch (error) {
      res.status(error.status || 500).json(error.data || { success: false, error: 'Erro interno' });
    }
  }

  async getUrlStats(req, res) {
    try {
      const result = await this.gatewayService.getUrlStats(req.params.shortCode, req.correlationId);
      res.status(200).json(result);
    } catch (error) {
      res.status(error.status || 500).json(error.data || { success: false, error: 'Erro interno' });
    }
  }

  async redirect(req, res) {
    try {
      const { shortCode } = req.params;

      if (this.gatewayService.isReservedPath(shortCode)) {
        return res.status(404).json({ success: false, error: 'Nao encontrado' });
      }

      const result = await this.gatewayService.getOriginalUrl(shortCode, req.correlationId);

      if (result.location) {
        return res.redirect(result.status, result.location);
      }

      res.status(200).json(result.data);
    } catch (error) {
      res.status(error.status || 500).json(error.data || { success: false, error: 'Erro interno' });
    }
  }

  async health(req, res) {
    const services = await this.gatewayService.checkServicesHealth(req.correlationId);
    const allHealthy = Object.values(services).every(s => s.status === 'healthy');

    res.status(allHealthy ? 200 : 503).json({
      status: allHealthy ? 'healthy' : 'degraded',
      service: 'api-gateway',
      downstream: services
    });
  }

  info(req, res) {
    res.json({
      service: 'URL Shortener API Gateway',
      version: '1.0.0',
      architecture: 'Hexagonal',
      apiVersion: 'v1',
      endpoints: {
        v1: {
          createUrl: 'POST /v1/shorten',
          getUrl: 'GET /v1/urls/:shortCode'
        },
        public: {
          redirect: 'GET /:shortCode'
        },
        operational: {
          health: 'GET /health',
          info: 'GET /info'
        }
      }
    });
  }
}

module.exports = GatewayController;
