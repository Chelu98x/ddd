const RescueTeam = require('../models/RescueTeam');
const MissingPerson = require('../models/MissingPerson');
const Shelter = require('../models/Shelter');
const Hospital = require('../models/Hospital');
const ResourceRequest = require('../models/ResourceRequest');

const makeId = (p) => `${p}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

exports.listRescueTeams = async (req, res) => res.json({ data: await RescueTeam.find().sort({ createdAt: -1 }) });
exports.registerRescueTeam = async (req, res) => {
  const body = req.body;
  const location = body.location || (body.longitude != null ? { type:'Point', coordinates:[body.longitude, body.latitude] } : undefined);
  const team = await RescueTeam.create({ ...body, location, user: req.user?._id });
  req.app.get('io')?.emit('rescue-team:update', team);
  res.status(201).json({ data: team });
};

exports.listMissing = async (req, res) => {
  const filter = { isPublic: { $ne: false } }; if (req.query.status) filter.status = req.query.status;
  const data = await MissingPerson.find(filter).select('-contactInfo').sort({ createdAt: -1 }).limit(100);
  res.json({ data });
};
exports.createMissing = async (req, res) => {
  const b = req.body;
  const missing = await MissingPerson.create({ caseId: makeId('MP'), name:b.name, photographUrl:b.photographUrl,
    physicalDescription:b.physicalDescription, lastKnownLocation:{ type:'Point', coordinates:[Number(b.longitude), Number(b.latitude)] },
    lastSeenAt:b.lastSeenAt, additionalInfo:b.additionalInfo, contactInfo:b.contactInfo, submittedBy:req.user?._id });
  res.status(201).json({ data: missing });
};
exports.updateMissing = async (req, res) => {
  const missing = await MissingPerson.findByIdAndUpdate(req.params.id, req.body, { new:true, runValidators:true });
  if (!missing) return res.status(404).json({ message:'Missing person case not found' });
  res.json({ data: missing });
};

exports.listShelters = async (req, res) => res.json({ data: await Shelter.find().sort({ name:1 }) });
exports.upsertShelter = async (req, res) => {
  const b = req.body;
  const payload = { ...b, location: b.location || {type:'Point',coordinates:[Number(b.longitude),Number(b.latitude)]} };
  const shelter = b._id ? await Shelter.findByIdAndUpdate(b._id,payload,{new:true,runValidators:true}) : await Shelter.create(payload);
  res.status(b._id ? 200 : 201).json({ data:shelter });
};

exports.listHospitals = async (req, res) => res.json({ data: await Hospital.find().sort({ name:1 }) });
exports.upsertHospital = async (req, res) => {
  const b=req.body;
  const payload={...b,location:b.location||{type:'Point',coordinates:[Number(b.longitude),Number(b.latitude)]}};
  const hospital=b._id?await Hospital.findByIdAndUpdate(b._id,payload,{new:true,runValidators:true}):await Hospital.create(payload);
  res.status(b._id?200:201).json({data:hospital});
};

exports.listResources = async (req,res)=>res.json({data:await ResourceRequest.find().sort({createdAt:-1})});
exports.createResource = async(req,res)=>{
  const b=req.body;
  const resource=await ResourceRequest.create({requestId:makeId('RR'),category:b.category,quantity:b.quantity,
    location:{type:'Point',coordinates:[Number(b.longitude),Number(b.latitude)]},urgency:b.urgency,description:b.description,requestedBy:req.user?._id});
  req.app.get('io')?.emit('resource-request:new',resource);
  res.status(201).json({data:resource});
};
exports.updateResource = async(req,res)=>{
  const resource=await ResourceRequest.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true});
  if(!resource)return res.status(404).json({message:'Resource request not found'});
  res.json({data:resource});
};
