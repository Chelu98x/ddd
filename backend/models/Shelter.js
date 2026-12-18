const mongoose = require('mongoose');

const shelterSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], required: true } },
  capacity: { type: Number, required: true, min: 0 },
  occupancy: { type: Number, default: 0, min: 0 },
  drinkingWater: Boolean,
  food: Boolean,
  toilets: Boolean,
  medicalAssistance: Boolean,
  electricity: Boolean,
  accessibility: Boolean,
  contactInfo: String,
  availabilityStatus: { type: String, enum: ['Open','Limited','Full','Closed'], default: 'Open' },
  lastConfirmedAt: { type: Date, default: Date.now }
}, { timestamps: true });
shelterSchema.index({ location: '2dsphere' });
module.exports = mongoose.model('Shelter', shelterSchema);
