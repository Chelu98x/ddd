const mongoose = require('mongoose');

const missingPersonSchema = new mongoose.Schema({
  caseId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  photographUrl: String,
  physicalDescription: { type: String, required: true },
  lastKnownLocation: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }
  },
  lastSeenAt: { type: Date, required: true },
  additionalInfo: String,
  contactInfo: String,
  status: { type: String, enum: ['Missing','Possible match','Found','Reunited','Closed'], default: 'Missing' },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
  isPublic: { type: Boolean, default: true }
}, { timestamps: true });
missingPersonSchema.index({ lastKnownLocation: '2dsphere' });
missingPersonSchema.index({ status: 1, createdAt: -1 });
module.exports = mongoose.model('MissingPerson', missingPersonSchema);
