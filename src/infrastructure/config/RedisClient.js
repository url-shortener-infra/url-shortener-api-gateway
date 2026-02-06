const Redis = require('ioredis');

class RedisClient {
  constructor() {
    if (RedisClient.instance) {
      return RedisClient.instance;
    }

    this.client = null;
    RedisClient.instance = this;
  }

  async connect() {
    const host = process.env.REDIS_HOST || 'localhost';
    const port = parseInt(process.env.REDIS_PORT) || 6379;

    this.client = new Redis({
      host,
      port,
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3
    });

    this.client.on('connect', () => {
      console.log('Redis connected');
    });

    this.client.on('error', (error) => {
      console.error('Redis error:', error.message);
    });

    return this.client;
  }

  getClient() {
    return this.client;
  }

  async disconnect() {
    if (this.client) {
      await this.client.quit();
    }
  }

  static getInstance() {
    if (!RedisClient.instance) {
      RedisClient.instance = new RedisClient();
    }
    return RedisClient.instance;
  }
}

module.exports = RedisClient;
