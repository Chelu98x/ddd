const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  requestId: { type: String, required: true, unique: true },
  category: { type: String, required: true, enum: ['Food','Drinking water','Medicine','Blood donation','Blankets','Clothing','Rescue equipment','Other'] },
  quantity: { type: Number, required: true, min: 1 },
  location: { type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], required: true } },
  urgency: { type: String, enum: ['low','medium','high','critical'], default: 'medium' },
  status: { type: String, enum: ['Pending','Approved','Assigned','Fulfilled','Rejected'], default: 'Pending' },
  description: String,
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' }
}, { timestamps: true });
resourceSchema.index({ location: '2dsphere' });
resourceSchema.index({ status: 1, urgency: 1 });
module.exports = mongoose.model('ResourceRequest', resourceSchema);
