function requestLogger(req, res, next) {
  const start = Date.now();
  const correlationId = req.correlationId || 'N/A';

  console.log(`[${correlationId}] --> ${req.method} ${req.originalUrl}`);

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${correlationId}] <-- ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });

  next();
}

module.exports = requestLogger;
