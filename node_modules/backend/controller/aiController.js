const EmergencyReport=require('../models/EmergencyReport');

const analyzeDescription=(description='',category='')=>{
  const text=`${description} ${category}`.toLowerCase();
  const indicators=[];
  if(/collapse|collapsed|rubble|trapped/.test(text))indicators.push('Possible structural damage or trapped occupants');
  if(/fire|smoke|flame/.test(text))indicators.push('Possible fire or smoke');
  if(/road|bridge|blocked|landslide/.test(text))indicators.push('Possible transport obstruction');
  if(/injur|bleeding|medical/.test(text))indicators.push('Possible medical emergency');
  const priority=indicators.length>=2?'critical':indicators.length===1?'high':'medium';
  return {suggestedCategory:category||'Other',damageIndicators:indicators,confidence:0.45,priority,
    explanation:'Preliminary text-based analysis only. Human verification and trained responders are required.',humanVerified:false};
};

exports.analyzeReport=async(req,res)=>{
  const {description='',category='',imageUrls=[]}=req.body;
  let result=analyzeDescription(description,category);
  if(process.env.OPENAI_API_KEY && imageUrls.length){
    try{
      const response=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.OPENAI_API_KEY}`},body:JSON.stringify({model:process.env.OPENAI_VISION_MODEL||'gpt-4o-mini',temperature:0,max_tokens:300,messages:[{role:'user',content:[{type:'text',text:`Analyze this emergency report conservatively. Return JSON only: suggestedCategory, damageIndicators, confidence, priority, explanation. Description: ${description}`},...imageUrls.slice(0,3).map(url=>({type:'image_url',image_url:{url}}))]}]})});
      if(response.ok){const payload=await response.json();const parsed=JSON.parse(payload.choices[0].message.content.replace(/```json|```/g,''));result={...parsed,humanVerified:false};}
    }catch(error){result.explanation=`${result.explanation} Vision analysis unavailable: ${error.message}`;}
  }
  res.json({data:{...result,confirmed:false,notice:'AI predictions are not confirmed facts and never establish structural safety.'}});
};

exports.findSimilar=async(req,res)=>{
  const report=await EmergencyReport.findById(req.params.id);
  if(!report)return res.status(404).json({message:'Report not found'});
  const nearby=await EmergencyReport.find({category:report.category,_id:{$ne:report._id},location:{ $near:{ $geometry:report.location,$maxDistance:3000 }}}).limit(10);
  res.json({data:nearby,notice:'Potential duplicates require moderator review'});
};
