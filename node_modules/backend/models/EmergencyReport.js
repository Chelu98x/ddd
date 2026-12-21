const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema({
  url: { type: String, required: true },
  resourceType: { type: String, enum: ['image', 'video'], default: 'image' },
  publicId: String
}, { _id: false });

const aiSchema = new mongoose.Schema({
  suggestedCategory: String,
  damageIndicators: [String],
  confidence: Number,
  priority: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
  explanation: String,
  humanVerified: { type: Boolean, default: false }
}, { _id: false });

const emergencyReportSchema = new mongoose.Schema({
  reportId: { type: String, required: true, unique: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  category: { type: String, required: true, enum: ['Flooded roads','Houses submerged','Missing persons','People trapped','Damaged bridges','Landslides','Blocked roads','Electricity hazards','Water contamination','Food and medicine shortage','Other emergency'] },
  description: { type: String, required: true, maxlength: 4000 },
  severity: { type: String, required: true, enum: ['low','medium','high','critical'] },
  location: {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true, validate: v => v.length === 2 }
  },
  address: String,
  affectedPeople: { type: Number, default: 0, min: 0 },
  injuredPeople: { type: Number, default: 0, min: 0 },
  rescueRequired: { type: Boolean, default: false },
  contactInfo: String,
  media: [mediaSchema],
  status: { type: String, enum: ['Pending','Under verification','Verified','Rescue assigned','In progress','Resolved','Rejected'], default: 'Pending' },
  verificationStatus: { type: String, enum: ['unverified','pending','verified','rejected'], default: 'pending' },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
  ai: aiSchema,
  source: { type: String, enum: ['citizen','official','demonstration'], default: 'citizen' }
}, { timestamps: true });

emergencyReportSchema.index({ location: '2dsphere' });
emergencyReportSchema.index({ createdAt: -1 });
emergencyReportSchema.index({ status: 1, category: 1 });

module.exports = mongoose.model('EmergencyReport', emergencyReportSchema);
