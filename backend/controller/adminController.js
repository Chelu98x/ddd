const User=require('../models/userModel');
const EmergencyReport=require('../models/EmergencyReport');
const SOSRequest=require('../models/SOSRequest');
const RescueTeam=require('../models/RescueTeam');
const MissingPerson=require('../models/MissingPerson');
const Shelter=require('../models/Shelter');
const ResourceRequest=require('../models/ResourceRequest');

exports.dashboard=async(req,res)=>{
  const [citizens,reports,sos,rescueTeams,missing,shelters,resources,verified,resolved] = await Promise.all([
    User.countDocuments({}),EmergencyReport.countDocuments({}),SOSRequest.countDocuments({status:{ $nin:['Resolved','Cancelled'] }}),
    RescueTeam.countDocuments({availability:{ $ne:'Unavailable' }}),MissingPerson.countDocuments({status:{ $in:['Missing','Possible match'] }}),
    Shelter.countDocuments({availabilityStatus:{ $ne:'Closed' }}),ResourceRequest.countDocuments({status:{ $in:['Pending','Approved','Assigned'] }}),
    EmergencyReport.countDocuments({verificationStatus:'verified'}),SOSRequest.countDocuments({status:'Resolved'})
  ]);
  res.json({data:{citizens,totalReports:reports,activeSOS:sos,activeRescueTeams:rescueTeams,missingPersons:missing,activeShelters:shelters,pendingResources:resources,verifiedReports:verified,unverifiedReports:reports-verified,rescuedPeople:resolved},disclaimer:'Counts include only database records. Demonstration records must not be reported as live emergencies.'});
};

exports.users=async(req,res)=>{
  const users=await User.find().select('-userPassword -otp').sort({createdAt:-1}).limit(500);
  res.json({data:users});
};
exports.updateUserRole=async(req,res)=>{
  const allowed=['citizen','volunteer','rescue-team','medical-staff','shelter-manager','moderator','administrator','seller'];
  if(!allowed.includes(req.body.userRole))return res.status(400).json({message:'Invalid role'});
  const user=await User.findByIdAndUpdate(req.params.id,{userRole:req.body.userRole},{new:true,runValidators:true}).select('-userPassword -otp');
  if(!user)return res.status(404).json({message:'User not found'});
  res.json({data:user});
};
