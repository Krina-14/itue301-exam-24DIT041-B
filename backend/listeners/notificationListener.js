const parcelEvents = require('../events/parcelEvents');

// Register async listener once at startup; wrapped in try/catch so notification failures never crash the API.
parcelEvents.on('parcel-booked', async (data) => {
  try {
    console.log('[NOTIFY] start', new Date().toISOString(), data.trackingId);
    // Simulate a slow external SMS/email gateway delay without blocking the HTTP booking response.
    await new Promise((r) => setTimeout(r, 2000));
    console.log(
      '[NOTIFY] done',
      new Date().toISOString(),
      `SMS sent for ${data.trackingId} to ${data.email} (dest ${data.destinationCity})`
    );
  } catch (e) {
    console.error('[NOTIFY] error', e.message);
  }
});
