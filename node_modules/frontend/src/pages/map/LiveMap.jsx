import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Crosshair, Layers3, Navigation, Search } from 'lucide-react';
import { API } from '../../../global/http';
import { socket } from '../../services/socket';

const icon = (color, shape='circle') => L.divIcon({
  className:'',
  html:`<div style="width:30px;height:30px;border-radius:${shape==='circle'?'50%':'8px'};background:${color};border:2px solid white;box-shadow:0 0 18px ${color}80"></div>`
});
const icons={
  report:icon('#ef4444'), shelter:icon('#22c55e','square'),
  hospital:icon('#60a5fa','square'), team:icon('#f59e0b'),
  person:icon('#38bdf8','circle')
};
const categories=['All','Flooded roads','Houses submerged','Missing persons','People trapped','Damaged bridges','Landslides','Blocked roads','Electricity hazards','Water contamination','Food and medicine shortage','Other emergency'];

function distanceKm(from, to) {
  const [lat1, lon1] = from;
  const [lat2, lon2] = to;
  const earthRadius = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function FlyTo({position}) {
  const map=useMap();
  useEffect(()=>{if(position)map.flyTo(position,13)},[position,map]);
  return null;
}

function FitRoute({positions}) {
  const map=useMap();
  useEffect(()=>{
    if(positions?.length>1)map.fitBounds(positions,{padding:[45,45],maxZoom:14});
  },[positions,map]);
  return null;
}

export default function LiveMap(){
  const [reports,setReports]=useState([]);
  const [shelters,setShelters]=useState([]);
  const [hospitals,setHospitals]=useState([]);
  const [osmHospitals,setOsmHospitals]=useState([]);
  const [teams,setTeams]=useState([]);
  const [category,setCategory]=useState('All');
  const [severity,setSeverity]=useState('All');
  const [query,setQuery]=useState('');
  const [position,setPosition]=useState([27.7172,85.324]);
  const [locationReady,setLocationReady]=useState(false);
  const [locationError,setLocationError]=useState('');
  const [selectedHospital,setSelectedHospital]=useState(null);
  const [routeGeometry,setRouteGeometry]=useState(null);
  const [routeInfo,setRouteInfo]=useState(null);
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

  const allHospitals=useMemo(()=>{
    const merged=new Map();
    [...osmHospitals,...hospitals].forEach(h=>{
      if(h.location?.coordinates)merged.set(h._id||h.name, h);
    });
    return [...merged.values()];
  },[hospitals,osmHospitals]);

  useEffect(()=>{
    const controller=new AbortController();
    const latOffset=.12;
    const lonOffset=.12;
    const viewbox=`${position[1]-lonOffset},${position[0]+latOffset},${position[1]+lonOffset},${position[0]-latOffset}`;
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=hospital&bounded=1&viewbox=${encodeURIComponent(viewbox)}&limit=20&accept-language=en`,{signal:controller.signal})
      .then(r=>r.ok?r.json():Promise.reject())
      .then(data=>{
        const found=(data||[])
          .map((place,index)=>{
            const lat=Number(place.lat);
            const lon=Number(place.lon);
            if(!lat||!lon)return null;
            return {
              _id:`osm-${place.place_id||index}`,
              name:place.name||place.display_name?.split(',')[0]||'Nearby hospital',
              location:{coordinates:[lon,lat]},
              availableBeds:0,
              availabilityStatus:'Hospital',
              source:'OpenStreetMap'
            };
          })
          .filter(Boolean);
        setOsmHospitals(found);
      })
      .catch(()=>setOsmHospitals([]));
    return()=>controller.abort();
  },[position]);

  const nearestHospitals=useMemo(()=>allHospitals
    .filter(h=>h.location?.coordinates)
    .map(h=>({
      ...h,
      distance:distanceKm(position,[h.location.coordinates[1],h.location.coordinates[0]])
    }))
    .sort((a,b)=>a.distance-b.distance)
    .slice(0,5),
  [allHospitals,position]);

  useEffect(()=>{
    if(!nearestHospitals.length)return;
    setSelectedHospital(current=>{
      if(current){
        return nearestHospitals.find(h=>h._id===current._id)||nearestHospitals[0];
      }
      return nearestHospitals[0];
    });
  },[nearestHospitals]);

  useEffect(()=>{
    if(!selectedHospital?.location?.coordinates){
      setRouteGeometry(null);
      setRouteInfo(null);
      return;
    }
    const from=[position[1],position[0]];
    const to=[selectedHospital.location.coordinates[0],selectedHospital.location.coordinates[1]];
    const cacheKey=`floodconnect-route-${position[0].toFixed(4)}-${position[1].toFixed(4)}-${to[0].toFixed(4)}-${to[1].toFixed(4)}`;
    const fallbackDistance=distanceKm(position,[to[1],to[0]]);
    const fallbackPositions=[position,[to[1],to[0]]];
    try{
      const cached=JSON.parse(localStorage.getItem(cacheKey));
      if(cached?.positions?.length>1){
        setRouteGeometry(cached.positions);
        setRouteInfo(cached.info);
      }
    }catch{}
    if(!navigator.onLine){
      setRouteGeometry(fallbackPositions);
      setRouteInfo({distance:fallbackDistance,duration:null,source:'Offline estimate'});
      return;
    }
    const controller=new AbortController();
    fetch(`https://router.project-osrm.org/route/v1/driving/${from[0]},${from[1]};${to[0]},${to[1]}?overview=full&geometries=geojson`,{signal:controller.signal})
      .then(r=>r.ok?r.json():Promise.reject())
      .then(data=>{
        const route=data.routes?.[0]?.geometry?.coordinates;
        if(route){
          const positions=route.map(([lon,lat])=>[lat,lon]);
          const routeInfo={distance:(data.routes[0].distance||0)/1000,duration:data.routes[0].duration||null,source:'Live driving route'};
          setRouteGeometry(positions);
          setRouteInfo(routeInfo);
          localStorage.setItem(cacheKey,JSON.stringify({positions,info:routeInfo}));
        }
      })
      .catch(()=>{
        setRouteGeometry(fallbackPositions);
        setRouteInfo({distance:fallbackDistance,duration:null,source:'Offline estimate'});
      });
    return()=>controller.abort();
  },[position,selectedHospital]);

  const locate=()=>navigator.geolocation?.getCurrentPosition(
    p=>{
      setPosition([p.coords.latitude,p.coords.longitude]);
      setLocationReady(true);
      setLocationError('');
      setSelectedHospital(null);
    },
    error=>{
      setLocationReady(false);
      setLocationError(error.code===1?'Location permission denied':'Unable to find your location');
    },
    {enableHighAccuracy:true}
  );
  const search=async(e)=>{
    e.preventDefault(); if(!query.trim())return;
    try{
      const r=await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
      const d=await r.json();
      if(d[0]){
        setPosition([Number(d[0].lat),Number(d[0].lon)]);
        setLocationReady(false);
        setSelectedHospital(null);
      }
    }catch{return}
  };

  return <main className="min-h-[calc(100vh-64px)] bg-[#0B1120] text-white">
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
        {locationError&&<p className="mt-2 text-xs text-red-400">{locationError}</p>}
        <div className="mt-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400"><Navigation size={13}/>Nearest hospitals</div>
          {nearestHospitals.length ? <div className="space-y-2">
            {nearestHospitals.map(h=>{
              const active=selectedHospital?._id===h._id;
              return <button key={h._id} onClick={()=>setSelectedHospital(h)} className={`w-full rounded-lg border px-3 py-2 text-left ${active?'border-blue-400/50 bg-blue-400/[0.12]':'border-white/[0.07] bg-white/[0.03] hover:border-white/[0.15]'}`}>
                <span className="block truncate text-xs font-bold text-white">{h.name}</span>
                <span className="mt-1 block text-[10px] text-gray-400">{h.distance<1?`${Math.round(h.distance*1000)} m`:`${h.distance.toFixed(1)} km`} away · {h.availableBeds??0} beds</span>
              </button>
            })}
          </div>:<p className="text-xs text-gray-600">No hospital locations available</p>}
        </div>
        {selectedHospital&&routeInfo&&<div className="mt-4 rounded-lg border border-blue-400/20 bg-blue-400/[0.08] p-3">
          <div className="flex items-center gap-2 text-xs font-black text-blue-300"><Navigation size={13}/>Route to {selectedHospital.name}</div>
          <p className="mt-2 text-xs text-gray-300">
            {routeInfo.distance<1?`${Math.round(routeInfo.distance*1000)} m`:`${routeInfo.distance.toFixed(1)} km`}
            {routeInfo.duration?` · ${Math.max(1,Math.round(routeInfo.duration/60))} min`:''}
          </p>
          <p className="mt-1 text-[10px] text-gray-500">{routeInfo.source}</p>
        </div>}
        <div className="mt-6 space-y-3 text-xs text-gray-400">{[['#ef4444','Community reports'],['#22c55e','Shelters'],['#60a5fa','Hospitals'],['#f59e0b','Rescue teams']].map(([c,l])=><p key={l}><span className="mr-2 inline-block h-2 w-2 rounded-full" style={{background:c}}/>{l}</p>)}</div>
        {loading&&<p className="mt-6 text-xs text-gray-600">Loading live records...</p>}
      </aside>
      <div className="map-shell h-[70vh] lg:h-full">
        <MapContainer center={position} zoom={13} preferCanvas>
          <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
          <FlyTo position={position}/>
          <Marker position={position} icon={icons.person}>
            <Popup><b>{locationReady?'Your live location':'Selected map area'}</b></Popup>
          </Marker>
          <Circle center={position} radius={locationReady?250:450} pathOptions={{color:'#38bdf8',fillColor:'#38bdf8',fillOpacity:.12}}/>
          {filtered.map(r=>r.location?.coordinates&&<Marker key={r._id} position={[r.location.coordinates[1],r.location.coordinates[0]]} icon={icons.report}><Popup><b>{r.title}</b><br/>{r.category}<br/>Status: {r.status}<br/>Severity: {r.severity}</Popup><Circle center={[r.location.coordinates[1],r.location.coordinates[0]]} radius={700} pathOptions={{color:r.severity==='critical'?'#ef4444':'#f59e0b',fillOpacity:.08}}/></Marker>)}
          {shelters.map(s=>s.location?.coordinates&&<Marker key={s._id} position={[s.location.coordinates[1],s.location.coordinates[0]]} icon={icons.shelter}><Popup><b>{s.name}</b><br/>Available: {Math.max(0,(s.capacity||0)-(s.occupancy||0))}</Popup></Marker>)}
          {allHospitals.map(h=>{
            if(!h.location?.coordinates)return null;
            const hospitalPosition=[h.location.coordinates[1],h.location.coordinates[0]];
            return <Marker key={h._id} position={hospitalPosition} icon={icons.hospital} eventHandlers={{click:()=>setSelectedHospital(h)}}><Popup><b>{h.name}</b><br/>Beds: {h.availableBeds??0}<br/>{h.availabilityStatus||'Operational'}</Popup></Marker>;
          })}
          {selectedHospital?.location?.coordinates&&<>
            <Polyline
              positions={routeGeometry||[position,[selectedHospital.location.coordinates[1],selectedHospital.location.coordinates[0]]]}
              pathOptions={{color:'#60a5fa',weight:5,opacity:.9,dashArray:routeGeometry?undefined:'8 10'}}
            />
            <FitRoute positions={routeGeometry||[position,[selectedHospital.location.coordinates[1],selectedHospital.location.coordinates[0]]]}/>
          </>}
          {teams.map(t=>t.location?.coordinates&&<Marker key={t._id} position={[t.location.coordinates[1],t.location.coordinates[0]]} icon={icons.team}><Popup><b>{t.name}</b><br/>{t.availability}</Popup></Marker>)}
        </MapContainer>
      </div>
    </div>
  </main>;
}
