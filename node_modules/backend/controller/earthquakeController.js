const EarthquakeEvent=require('../models/EarthquakeEvent');

exports.syncUSGS=async(req,res)=>{
  const minMagnitude=Number(req.query.minMagnitude||4.5);
  const url=`https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/${minMagnitude >= 6 ? '6.0_week' : minMagnitude >= 5 ? '4.5_week' : '2.5_week'}.geojson`;
  const response=await fetch(url,{headers:{Accept:'application/json'}});
  if(!response.ok)throw new Error(`USGS request failed: ${response.status}`);
  const feed=await response.json();
  const allowedRegions=req.query.region==='nepal'?feature=>{
    const [lng,lat]=feature.geometry.coordinates; return lng>=80&&lng<=88.5&&lat>=26&&lat<=30.5;
  }:()=>true;
  let imported=0;
  for(const feature of feed.features.filter(allowedRegions).slice(0,200)){
    const [lng,lat,depth]=feature.geometry.coordinates;
    const result=await EarthquakeEvent.updateOne({externalId:feature.id},{$set:{
      externalId:feature.id,magnitude:feature.properties.mag,place:feature.properties.place,
      occurredAt:new Date(feature.properties.time),depthKm:depth,
      location:{type:'Point',coordinates:[lng,lat]},source:'USGS',sourceUrl:feature.properties.url,fetchedAt:new Date()
    }},{upsert:true});
    if(result.upsertedCount)imported++;
  }
  res.json({source:'USGS',fetchedAt:new Date().toISOString(),imported,feedUpdated:feed.metadata?.generated});
};

exports.listEarthquakes=async(req,res)=>{
  const filter={};
  if(req.query.minMagnitude)filter.magnitude={$gte:Number(req.query.minMagnitude)};
  if(req.query.from||req.query.to){filter.occurredAt={};if(req.query.from)filter.occurredAt.$gte=new Date(req.query.from);if(req.query.to)filter.occurredAt.$lte=new Date(req.query.to);}
  if(req.query.region==='nepal')filter.location={ $geoWithin:{ $geometry:{type:'Polygon',coordinates:[[[80,26],[88.5,26],[88.5,30.5],[80,30.5],[80,26]]]}}};
  const data=await EarthquakeEvent.find(filter).sort({occurredAt:-1}).limit(200);
  res.json({data,source:'USGS',disclaimer:'Official earthquake data is sourced from USGS and may take time to update. This is not a prediction.'});
};
