import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Crosshair, MapPin, Radio, ShieldCheck, Siren } from 'lucide-react';
import { API } from '../../../global/http';

export default function Home(){
 const [reports,setReports]=useState([]);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{API.get('emergency/reports?limit=4').then(r=>{setReports(r.data.data||[]);setLoading(false)}).catch(()=>setLoading(false))},[]);
 const activeRequests=useMemo(()=>reports.filter(r=>r.status!=='Resolved').length,[reports]);
 return <div className="command-page">
  <section className="card" style={{overflow:'hidden'}}>
   <div style={{display:'grid',gridTemplateColumns:'minmax(0,1.1fr) minmax(320px,.9fr)',minHeight:'420px'}}>
    <div style={{padding:'52px'}}>
     <div className="status-pill success">Network available</div>
     <h1 style={{margin:'22px 0 0',maxWidth:'720px',fontSize:'clamp(48px,6vw,78px)',lineHeight:.96,letterSpacing:'-.06em'}}>Flood intelligence for faster rescue.</h1>
     <p style={{maxWidth:'620px',margin:'24px 0 0',color:'var(--muted)',fontSize:'15px',lineHeight:1.7}}>Coordinate verified reports, GPS-based SOS requests, shelter capacity, and emergency response activity from one command interface.</p>
     <div style={{display:'flex',flexWrap:'wrap',gap:'10px',marginTop:'28px'}}>
      <Link to="/map" className="primary-button" style={{background:'#2563EB'}}>Open live map <ArrowRight size={16}/></Link>
      <Link to="/report" className="secondary-button"><Radio size={16}/>Report incident</Link>
      <Link to="/emergency/sos" className="danger-button"><Siren size={16}/>Emergency SOS</Link>
     </div>
    </div>
    <div style={{borderLeft:'1px solid var(--border)',background:'#111827',padding:'22px',display:'grid',alignContent:'space-between'}}>
     <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><div><p className="eyebrow">Operational snapshot</p><strong style={{display:'block',marginTop:'8px'}}>Incident activity</strong></div><span className="status-pill success">Database feed</span></div>
     <div className="metric-grid" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))',marginTop:'18px'}}>
      {[{icon:Radio,label:'Flood reports',value:loading?'—':reports.length},{icon:ShieldCheck,label:'Active reports',value:loading?'—':activeRequests},{icon:Building2,label:'Shelters',value:'Live map'},{icon:Crosshair,label:'Position',value:'GPS'}].map(({icon:Icon,label,value})=><article className="card metric" key={label}><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={15}/></span></div><div className="metric-value" style={{fontSize:'22px'}}>{value}</div></article>)}
     </div>
     <div className="card" style={{marginTop:'12px',padding:'14px'}}>
      <p className="eyebrow">Recent reports</p>
      {reports.slice(0,3).map(r=><div key={r._id} style={{display:'flex',justifyContent:'space-between',gap:'12px',borderBottom:'1px solid rgba(148,163,184,.08)',padding:'12px 0'}}><span style={{fontSize:'12px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.title}</span><span className="status-pill danger">{r.severity}</span></div>)}
      {!loading&&reports.length===0&&<p style={{color:'var(--muted)',fontSize:'12px',margin:'14px 0 2px'}}>No reports have been received yet.</p>}
     </div>
    </div>
   </div>
  </section>
  <section style={{marginTop:'12px'}} className="action-grid">
   {[{icon:Siren,title:'Emergency SOS',text:'Send immediate GPS coordinates and assistance requirements.',to:'/emergency/sos'},{icon:MapPin,title:'Live operations map',text:'Locate incidents, safe shelters, hospitals, and rescue teams.',to:'/map'},{icon:ShieldCheck,title:'Community channel',text:'Use offline-first messaging with clear pending delivery states.',to:'/chat'}].map(({icon:Icon,title,text,to})=><Link key={title} to={to} className="card action-card"><Icon size={20} color="#F87171"/><strong>{title}</strong><p>{text}</p></Link>)}
  </section>
 </div>
}
