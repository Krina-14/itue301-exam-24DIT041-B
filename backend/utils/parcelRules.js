// Linear progression of active parcel delivery stages.
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// Customers may cancel a parcel only before it leaves the booking stage.
function canCancel(status) {
  return status === 'booked';
}

// Enforces strict one-step forward transitions; blocks skipping, reversing, or moving terminal states.
function nextStatusAllowed(current, requested) {
  const currentIndex = FLOW.indexOf(current);
  const requestedIndex = FLOW.indexOf(requested);

  // Reject if either status is outside the forward flow (e.g., 'cancelled') or already at 'delivered'.
  if (currentIndex === -1 || requestedIndex === -1) {
    return false;
  }

  return requestedIndex === currentIndex + 1;
}

module.exports = {
  FLOW,
  canCancel,
  nextStatusAllowed,
};
