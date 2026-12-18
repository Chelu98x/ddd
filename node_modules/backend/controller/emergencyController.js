const EmergencyReport = require('../models/EmergencyReport');
const SOSRequest = require('../models/SOSRequest');

const makeId = (prefix) => `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
const point = (coordinates) => ({ type: 'Point', coordinates: coordinates.map(Number) });

exports.createReport = async (req, res) => {
  const body = req.body || {};
  const coordinates = Array.isArray(body.coordinates) ? body.coordinates : (body.longitude != null && body.latitude != null ? [body.longitude, body.latitude] : null);
  if (!coordinates || coordinates.length !== 2 || coordinates.some(v => !Number.isFinite(Number(v)))) return res.status(400).json({ message: 'A valid geographic location is required' });

  const report = await EmergencyReport.create({
    reportId: makeId('ER'), title: body.title, category: body.category, description: body.description,
    severity: body.severity || 'medium', location: point(coordinates), address: body.address,
    affectedPeople: body.affectedPeople || 0, injuredPeople: body.injuredPeople || 0,
    rescueRequired: body.rescueRequired === true || body.rescueRequired === 'true', contactInfo: body.contactInfo,
    submittedBy: req.user?._id, media: body.media || []
  });

  req.app.get('io')?.emit('emergency-report:new', report);
  res.status(201).json({ message: 'Emergency report submitted', data: report });
};

exports.listReports = async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.severity) filter.severity = req.query.severity;
  if (req.query.near && req.query.radiusKm) {
    const [lng, lat] = req.query.near.split(',').map(Number);
    filter.location = { $near: { $geometry: point([lng, lat]), $maxDistance: Number(req.query.radiusKm) * 1000 } };
  }
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
  const [data, total] = await Promise.all([
    EmergencyReport.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    EmergencyReport.countDocuments(filter)
  ]);
  res.json({ data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
};

exports.getReport = async (req, res) => {
  const report = await EmergencyReport.findOne({ $or: [{ _id: req.params.id }, { reportId: req.params.id }] });
  if (!report) return res.status(404).json({ message: 'Report not found' });
  res.json({ data: report });
};

exports.updateReportStatus = async (req, res) => {
  const allowed = ['Pending','Under verification','Verified','Rescue assigned','In progress','Resolved','Rejected'];
  if (req.body.status && !allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid report status' });
  const report = await EmergencyReport.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!report) return res.status(404).json({ message: 'Report not found' });
  req.app.get('io')?.emit('emergency-report:update', report);
  res.json({ data: report });
};

exports.createSOS = async (req, res) => {
  const body = req.body || {};
  const coordinates = body.coordinates;
  if (!Array.isArray(coordinates) || coordinates.length !== 2) return res.status(400).json({ message: 'GPS location is required for an SOS request' });
  const sos = await SOSRequest.create({ sosId: makeId('SOS'), category: body.category, message: body.message,
    location: point(coordinates), citizen: req.user?._id, contactInfo: body.contactInfo,
    personalDetailsRestricted: true });
  req.app.get('io')?.emit('sos:new', { _id: sos._id, sosId: sos.sosId, category: sos.category, location: sos.location, status: sos.status, createdAt: sos.createdAt });
  res.status(201).json({ message: 'SOS received by the server. Do not report successful delivery until confirmed.', data: { _id: sos._id, sosId: sos.sosId, status: sos.status, createdAt: sos.createdAt } });
};

exports.listSOS = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category) filter.category = req.query.category;
  const data = await SOSRequest.find(filter).select('sosId category location status assignedTeam createdAt updatedAt').sort({ createdAt: -1 }).limit(100);
  res.json({ data });
};

exports.trackSOS = async (req, res) => {
  const sos = await SOSRequest.findOne({ $or: [{ _id: req.params.id }, { sosId: req.params.id }] }).select('-contactInfo -citizen');
  if (!sos) return res.status(404).json({ message: 'SOS request not found' });
  res.json({ data: sos });
};

exports.updateSOSStatus = async (req, res) => {
  const allowed = ['Pending','Rescue assigned','Traveling','At incident location','In progress','Resolved','Cancelled'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid SOS status' });
  const sos = await SOSRequest.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!sos) return res.status(404).json({ message: 'SOS request not found' });
  req.app.get('io')?.emit('sos:update', sos);
  res.json({ data: sos });
};
