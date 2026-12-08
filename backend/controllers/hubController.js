const Hub = require('../models/Hub');
const cache = require('../utils/cache');

const HUBS_CACHE_KEY = 'hubs:all';

// Lists all dispatch hubs sorted alphabetically, serving from node-cache when available.
async function listHubs(req, res, next) {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    // Cache miss: query MongoDB, cache plain objects for 60s, and mark header as MISS.
    const hubs = await Hub.find().sort({ name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');

    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
}

// Toggles a hub's isOperational flag and invalidates the cached hubs list; restricted to agents.
async function toggleHubOperational(req, res, next) {
  try {
    const hub = await Hub.findById(req.params.id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    // Delete the cached hub list so the next GET /hubs fetches fresh data from MongoDB.
    cache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listHubs,
  toggleHubOperational,
};
