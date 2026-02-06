const GatewayService = require('../../application/services/GatewayService');
const HttpProxyAdapter = require('../adapters/outbound/proxy/HttpProxyAdapter');
const GatewayController = require('../adapters/inbound/http/controllers/GatewayController');
const RateLimiter = require('./RateLimiter');

class Container {
  constructor() {
    if (Container.instance) {
      return Container.instance;
    }

    this.instances = {};
    Container.instance = this;
  }

  getRateLimiter() {
    if (!this.instances.rateLimiter) {
      this.instances.rateLimiter = RateLimiter.getInstance();
    }
    return this.instances.rateLimiter;
  }

  getProxyAdapter() {
    if (!this.instances.proxyAdapter) {
      this.instances.proxyAdapter = new HttpProxyAdapter();
    }
    return this.instances.proxyAdapter;
  }

  getGatewayService() {
    if (!this.instances.gatewayService) {
      const proxyAdapter = this.getProxyAdapter();
      this.instances.gatewayService = new GatewayService(proxyAdapter);
    }
    return this.instances.gatewayService;
  }

  getGatewayController() {
    if (!this.instances.gatewayController) {
      const gatewayService = this.getGatewayService();
      this.instances.gatewayController = new GatewayController(gatewayService);
    }
    return this.instances.gatewayController;
  }

  static getInstance() {
    if (!Container.instance) {
      Container.instance = new Container();
    }
    return Container.instance;
  }
}

module.exports = Container;
