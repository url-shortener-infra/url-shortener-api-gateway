const services = {
  shortener: {
    name: "url-shortener-service",
    url: process.env.SHORTENER_SERVICE_URL || "http://localhost:3001",
    healthPath: "/v1/health",
    timeout: 5000,
  },
  redirect: {
    name: "url-redirect-service",
    url: process.env.REDIRECT_SERVICE_URL || "http://localhost:3002",
    healthPath: "/health",
    timeout: 3000,
  },
};

module.exports = services;
