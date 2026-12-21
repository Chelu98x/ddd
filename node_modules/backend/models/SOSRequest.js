const mongoose = require('mongoose');

const sosSchema = new mongoose.Schema({
  sosId: { type: String, required: true, unique: true },
  category: { type: String, required: true, enum: ['I am trapped','I am injured','I need medical help','I need food and water','Someone is missing','I need evacuation','Other emergency'] },
  message: { type: String, maxlength: 1000 },
  location: {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true, validate: v => v.length === 2 }
  },
  status: { type: String, enum: ['Pending','Rescue assigned','Traveling','At incident location','In progress','Resolved','Cancelled'], default: 'Pending' },
  personalDetailsRestricted: { type: Boolean, default: true },
  citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
  assignedTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'RescueTeam' },
  contactInfo: String
}, { timestamps: true });

sosSchema.index({ location: '2dsphere' });
sosSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('SOSRequest', sosSchema);
