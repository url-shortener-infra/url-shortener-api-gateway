const crypto = require('crypto');

const CORRELATION_ID_HEADER = 'x-correlation-id';

function generateCorrelationId() {
  return crypto.randomUUID();
}

function correlationIdMiddleware(req, res, next) {
  const existingId = req.headers[CORRELATION_ID_HEADER];
  const correlationId = existingId || generateCorrelationId();

  req.correlationId = correlationId;

  res.setHeader(CORRELATION_ID_HEADER, correlationId);

  next();
}

module.exports = {
  correlationIdMiddleware,
  CORRELATION_ID_HEADER
};
