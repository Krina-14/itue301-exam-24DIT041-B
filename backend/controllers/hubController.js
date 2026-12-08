const Hub = require('../models/Hub');

// Lists all dispatch hubs sorted alphabetically for booking dropdowns and status boards.
async function listHubs(req, res, next) {
  try {
    // TODO (Task 5): check node-cache for cached hubs list before querying MongoDB.
    const hubs = await Hub.find().sort({ name: 1 });

    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
}

// Toggles a hub's isOperational flag; restricted to agents.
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

    // TODO (Task 5): invalidate cached hubs list after toggling status.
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
