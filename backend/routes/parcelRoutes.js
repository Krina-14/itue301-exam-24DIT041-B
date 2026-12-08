const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const {
  createParcel,
  getAllParcels,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
} = require('../controllers/parcelController');

const router = express.Router();

// Staff endpoint to view all customers' parcels (optional ?status= filter).
router.get('/', authGuard, authorize('agent', 'admin'), getAllParcels);

// Customer endpoints for booking and viewing own parcels (declared before /:id routes).
router.post('/', authGuard, authorize('customer'), validateParcel, createParcel);
router.get('/my', authGuard, authorize('customer'), getMyParcels);

// Owner-checked endpoint to cancel a booked parcel.
router.patch('/:id/cancel', authGuard, cancelParcel);

// Staff-only endpoint to advance a parcel one step along the delivery flow.
router.patch('/:id/status', authGuard, authorize('agent', 'admin'), updateParcelStatus);

module.exports = router;
