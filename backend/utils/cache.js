const NodeCache = require('node-cache');

// Export one shared in-memory cache instance (60s TTL) across all controllers.
const cache = new NodeCache({ stdTTL: 60 });

module.exports = cache;
