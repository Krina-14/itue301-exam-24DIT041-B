const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { listHubs, toggleHubOperational } = require('../controllers/hubController');

const router = express.Router();

// Public endpoint to fetch available dispatch hubs.
router.get('/', listHubs);

// Staff-only endpoint (agent or admin) to toggle a hub between operational and closed.
router.patch('/:id', authGuard, authorize('agent', 'admin'), toggleHubOperational);

module.exports = router;
