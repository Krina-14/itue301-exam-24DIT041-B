const EventEmitter = require('events');

// Custom EventEmitter class for asynchronous, decoupled parcel domain events.
class ParcelEvents extends EventEmitter {}

// Export a single shared instance so controllers emit to the same bus listeners subscribe to.
module.exports = new ParcelEvents();
