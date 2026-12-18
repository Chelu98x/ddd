const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], required: true } },
  availableBeds: { type: Number, default: 0, min: 0 },
  emergencyServices: [String],
  medicalCapacity: String,
  contactInfo: String,
  availabilityStatus: { type: String, enum: ['Operational','Limited','Over capacity','Closed'], default: 'Operational' },
  lastConfirmedAt: { type: Date, default: Date.now }
}, { timestamps: true });
hospitalSchema.index({ location: '2dsphere' });
module.exports = mongoose.model('Hospital', hospitalSchema);
