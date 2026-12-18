const mongoose = require('mongoose');

const earthquakeSchema = new mongoose.Schema({
  externalId: { type: String, required: true, unique: true },
  magnitude: { type: Number, required: true },
  place: { type: String, required: true },
  occurredAt: { type: Date, required: true },
  depthKm: Number,
  location: { type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], required: true } },
  source: { type: String, default: 'USGS' },
  sourceUrl: String,
  fetchedAt: { type: Date, default: Date.now }
}, { timestamps: true });
earthquakeSchema.index({ location: '2dsphere' });
earthquakeSchema.index({ occurredAt: -1, magnitude: -1 });
module.exports = mongoose.model('EarthquakeEvent', earthquakeSchema);
