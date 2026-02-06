require('dotenv').config();

const express = require('express');
const Container = require('./infrastructure/config/Container');
const RateLimiter = require('./infrastructure/config/RateLimiter');
const createGatewayRoutes = require('./infrastructure/adapters/inbound/http/routes/gatewayRoutes');
const errorHandler = require('./infrastructure/adapters/inbound/http/middlewares/errorHandler');
const { correlationIdMiddleware } = require('./infrastructure/adapters/inbound/http/middlewares/correlationId');
const requestLogger = require('./infrastructure/adapters/inbound/http/middlewares/requestLogger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(correlationIdMiddleware);
app.use(requestLogger);

const rateLimiter = RateLimiter.getInstance();
app.use(rateLimiter.getGlobalLimiter());

const container = Container.getInstance();
const gatewayController = container.getGatewayController();
const gatewayRoutes = createGatewayRoutes(gatewayController);

app.use('/', gatewayRoutes);
app.use(errorHandler);

async function startServer() {
  try {
    app.listen(PORT, () => {
      console.log(`API Gateway running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error starting server:', error.message);
    process.exit(1);
  }
}

async function gracefulShutdown() {
  console.log('\nShutting down server...');
  process.exit(0);
}

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

startServer();
