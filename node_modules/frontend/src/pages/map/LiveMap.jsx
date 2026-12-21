import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Crosshair, Layers3, Search } from 'lucide-react';
import { API } from '../../../global/http';
import { socket } from '../../services/socket';

const icon = (color, shape='circle') => L.divIcon({
  className:'',
  html:`<div style="width:30px;height:30px;border-radius:${shape==='circle'?'50%':'8px'};background:${color};border:2px solid white;box-shadow:0 0 18px ${color}80"></div>`
});
const icons={
  report:icon('#ef4444'), shelter:icon('#22c55e','square'),
  hospital:icon('#60a5fa','square'), team:icon('#f59e0b')
};
const categories=['All','Flooded roads','Houses submerged','Missing persons','People trapped','Damaged bridges','Landslides','Blocked roads','Electricity hazards','Water contamination','Food and medicine shortage','Other emergency'];

function FlyTo({position}) {
  const map=useMap();
  useEffect(()=>{if(position)map.flyTo(position,13)},[position,map]);
  return null;
}

export default function LiveMap(){
  const [reports,setReports]=useState([]);
  const [shelters,setShelters]=useState([]);
  const [hospitals,setHospitals]=useState([]);
  const [teams,setTeams]=useState([]);
  const [category,setCategory]=useState('All');
  const [severity,setSeverity]=useState('All');
  const [query,setQuery]=useState('');
  const [position,setPosition]=useState([27.7172,85.324]);
  const [loading,setLoading]=useState(true);

  useEffect(()=>{
    Promise.allSettled([
      API.get('emergency/reports'),
      API.get('operations/shelters'),
      API.get('operations/hospitals'),
      API.get('operations/rescue-teams')
    ]).then(results=>{
      const [r,s,h,t]=results.map(x=>x.status==='fulfilled'?x.value.data.data||[]:[]);
      setReports(r);setShelters(s);setHospitals(h);setTeams(t);setLoading(false);
    });
    socket.on('emergency-report:new',r=>setReports(v=>[r,...v.filter(x=>x._id!==r._id)]));
    return()=>socket.off('emergency-report:new');
  },[]);

  const filtered=useMemo(()=>reports.filter(r=>
    (category==='All'||r.category===category)&&(severity==='All'||r.severity===severity)
  ),[reports,category,severity]);

  const locate=()=>navigator.geolocation?.getCurrentPosition(
    p=>setPosition([p.coords.latitude,p.coords.longitude]),
    ()=>{},
    {enableHighAccuracy:true}
  );
  const search=async(e)=>{
    e.preventDefault(); if(!query.trim())return;
    try{
      const r=await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
      const d=await r.json();
      if(d[0])setPosition([Number(d[0].lat),Number(d[0].lon)]);
    }catch{return}
  };

  return <main className="min-h-screen bg-[#050505] pt-18 text-white">
    <div className="border-b border-white/[0.07] bg-[#080a09] px-4 py-4">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-4">
        <div><p className="text-[10px] font-black uppercase tracking-[.22em] text-blue-400">GIS Operations</p><h1 className="mt-1 text-xl font-black">Live flood emergency map</h1></div>
        <form onSubmit={search} className="ml-auto flex w-full max-w-md gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3"><Search size={15} className="text-gray-500"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search location" className="w-full bg-transparent py-2.5 text-sm outline-none"/></div>
          <button className="rounded-lg bg-blue-500 px-4 text-sm font-black text-white">Search</button>
        </form>
      </div>
    </div>
    <div className="mx-auto grid max-w-[1500px] lg:h-[calc(100vh-136px)] lg:grid-cols-[260px_1fr]">
      <aside className="border-r border-white/[0.07] bg-[#080a09] p-4">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400"><Layers3 size={14}/>Map layers</div>
        <label className="mt-5 block text-[11px] text-gray-500">Incident category</label>
        <select value={category} onChange={e=>setCategory(e.target.value)} className="mt-2 w-full rounded-lg border border-white/[0.08] bg-[#101411] px-3 py-2.5 text-sm">{categories.map(x=><option key={x}>{x}</option>)}</select>
        <label className="mt-4 block text-[11px] text-gray-500">Severity</label>
        <select value={severity} onChange={e=>setSeverity(e.target.value)} className="mt-2 w-full rounded-lg border border-white/[0.08] bg-[#101411] px-3 py-2.5 text-sm"><option>All</option><option>low</option><option>medium</option><option>high</option><option>critical</option></select>
        <button onClick={locate} className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-blue-400/20 bg-blue-400/[0.08] px-3 py-3 text-sm font-bold text-blue-400"><Crosshair size={15}/>Use my GPS</button>
        <div className="mt-6 space-y-3 text-xs text-gray-400">{[['#ef4444','Community reports'],['#22c55e','Shelters'],['#60a5fa','Hospitals'],['#f59e0b','Rescue teams']].map(([c,l])=><p key={l}><span className="mr-2 inline-block h-2 w-2 rounded-full" style={{background:c}}/>{l}</p>)}</div>
        {loading&&<p className="mt-6 text-xs text-gray-600">Loading live records...</p>}
      </aside>
      <div className="map-shell h-[70vh] lg:h-full">
        <MapContainer center={position} zoom={13} preferCanvas>
          <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
          <FlyTo position={position}/>
          {filtered.map(r=>r.location?.coordinates&&<Marker key={r._id} position={[r.location.coordinates[1],r.location.coordinates[0]]} icon={icons.report}><Popup><b>{r.title}</b><br/>{r.category}<br/>Status: {r.status}<br/>Severity: {r.severity}</Popup><Circle center={[r.location.coordinates[1],r.location.coordinates[0]]} radius={700} pathOptions={{color:r.severity==='critical'?'#ef4444':'#f59e0b',fillOpacity:.08}}/></Marker>)}
          {shelters.map(s=>s.location?.coordinates&&<Marker key={s._id} position={[s.location.coordinates[1],s.location.coordinates[0]]} icon={icons.shelter}><Popup><b>{s.name}</b><br/>Available: {Math.max(0,(s.capacity||0)-(s.occupancy||0))}</Popup></Marker>)}
          {hospitals.map(h=>h.location?.coordinates&&<Marker key={h._id} position={[h.location.coordinates[1],h.location.coordinates[0]]} icon={icons.hospital}><Popup><b>{h.name}</b><br/>Beds: {h.availableBeds}<br/>{h.availabilityStatus}</Popup></Marker>)}
          {teams.map(t=>t.location?.coordinates&&<Marker key={t._id} position={[t.location.coordinates[1],t.location.coordinates[0]]} icon={icons.team}><Popup><b>{t.name}</b><br/>{t.availability}</Popup></Marker>)}
        </MapContainer>
      </div>
    </div>
  </main>;
}
