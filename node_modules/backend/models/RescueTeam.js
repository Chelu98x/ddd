const mongoose = require('mongoose');

const rescueTeamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  organization: String,
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
  skills: [{ type: String }],
  availability: { type: String, enum: ['Available','Assigned','Traveling','At incident location','Rescue in progress','Completed','Unavailable'], default: 'Available' },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [85.3240, 27.7172] }
  },
  activeAssignments: { type: Number, default: 0 },
  contactInfo: String
}, { timestamps: true });

rescueTeamSchema.index({ location: '2dsphere' });
rescueTeamSchema.index({ availability: 1 });
module.exports = mongoose.model('RescueTeam', rescueTeamSchema);
