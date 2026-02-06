const express = require('express');
const RateLimiter = require('../../../../config/RateLimiter');

function createGatewayRoutes(gatewayController) {
  const router = express.Router();
  const rateLimiter = RateLimiter.getInstance();

  const createLimiter = rateLimiter.getCreateLimiter();
  const redirectLimiter = rateLimiter.getRedirectLimiter();

  // Rotas versionadas (API v1)
  router.post('/v1/shorten', createLimiter, (req, res) => {
    gatewayController.createShortUrl(req, res);
  });

  router.get('/v1/urls/:shortCode', (req, res) => {
    gatewayController.getUrlStats(req, res);
  });

  router.get('/health', (req, res) => {
    gatewayController.health(req, res);
  });

  router.get('/info', (req, res) => {
    gatewayController.info(req, res);
  });

  router.get('/:shortCode', redirectLimiter, (req, res) => {
    gatewayController.redirect(req, res);
  });

  return router;
}

module.exports = createGatewayRoutes;
