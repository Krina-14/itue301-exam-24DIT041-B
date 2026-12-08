const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');
const { calculateCharge } = require('../utils/charge');
const { generateTrackingId } = require('../utils/trackingId');
const { canCancel, nextStatusAllowed } = require('../utils/parcelRules');

// Books a new parcel for the logged-in customer with server-computed charge and trackingId.
async function createParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // Verify the chosen origin hub exists and is currently accepting parcels.
    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist',
      });
    }
    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub is currently non-operational',
      });
    }

    // Default serviceType to 'standard' if omitted and ignore any client-supplied charge.
    const resolvedService = serviceType || 'standard';
    const charge = calculateCharge(weightKg, resolvedService);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType: resolvedService,
      charge,
      status: 'booked',
    });

    await parcel.populate('originHubId', 'name city');

    // Look up customer email and fire non-blocking booking notification before responding.
    const customer = await Customer.findById(req.user.id).select('email');
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'unknown',
    });

    return res.status(201).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

// Fetches all parcels across all customers for agents and admins, newest first.
async function getAllParcels(req, res, next) {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const parcels = await Parcel.find(filter)
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email phone');

    return res.status(200).json({
      success: true,
      count: parcels.length,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
}

// Fetches all parcels belonging to the authenticated customer, newest first.
async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
}

// Cancels a parcel if it belongs to the caller and is still in the 'booked' stage.
async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    // Prevent customers from cancelling another customer's parcel.
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcels',
      });
    }

    // Enforce cancellation rule: only 'booked' parcels can be cancelled.
    if (!canCancel(parcel.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel in '${parcel.status}' status; only 'booked' parcels can be cancelled`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

// Advances a parcel to its next sequential delivery stage; restricted to agents.
async function updateParcelStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Target status is required',
      });
    }

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    // Block backward, skipped, or post-terminal transitions using shared parcelRules.
    if (!nextStatusAllowed(parcel.status, status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${status}'`,
      });
    }

    parcel.status = status;
    await parcel.save();
    await parcel.populate('originHubId', 'name city');
    await parcel.populate('customerId', 'name email phone');

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createParcel,
  getAllParcels,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
