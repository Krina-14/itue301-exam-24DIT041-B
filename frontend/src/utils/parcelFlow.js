// Forward-only parcel lifecycle stages matching backend utils/parcelRules.js.
export const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// Returns the single allowed next status, or null for delivered/cancelled parcels.
export function getNextStatus(currentStatus) {
  const idx = FLOW.indexOf(currentStatus);
  if (idx === -1 || idx >= FLOW.length - 1) {
    return null;
  }
  return FLOW[idx + 1];
}

// Status pill background colours from The Dispatch Office design system.
export const STATUS_COLORS = {
  booked: '#F2B632',
  'in-transit': '#E8833A',
  'out-for-delivery': '#6B3A5B',
  delivered: '#2F6B4F',
  cancelled: '#9A8F83',
};

// Accessible text contrast colour paired with each status pill background.
export const STATUS_TEXT_COLORS = {
  booked: '#2B1D14',
  'in-transit': '#2B1D14',
  'out-for-delivery': '#F4EBDD',
  delivered: '#F4EBDD',
  cancelled: '#2B1D14',
};
