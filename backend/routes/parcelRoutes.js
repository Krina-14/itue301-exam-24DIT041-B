const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const {
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
} = require('../controllers/parcelController');

const router = express.Router();

// Customer endpoints for booking and viewing own parcels.
router.post('/', authGuard, authorize('customer'), validateParcel, createParcel);
router.get('/my', authGuard, authorize('customer'), getMyParcels);

// Owner-checked endpoint to cancel a booked parcel.
router.patch('/:id/cancel', authGuard, cancelParcel);

// Agent-only endpoint to advance a parcel one step along the delivery flow.
router.patch('/:id/status', authGuard, authorize('agent'), updateParcelStatus);

module.exports = router;
