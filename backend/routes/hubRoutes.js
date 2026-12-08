const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { listHubs, toggleHubOperational } = require('../controllers/hubController');

const router = express.Router();

// Public endpoint to fetch available dispatch hubs.
router.get('/', listHubs);

// Agent-only endpoint to toggle a hub between operational and non-operational.
router.patch('/:id', authGuard, authorize('agent'), toggleHubOperational);

module.exports = router;
