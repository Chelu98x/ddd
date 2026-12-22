import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { API } from '../../../global/http';

export default function Operations(){
 const location=useLocation();
 const routeTab=location.pathname==='/' || location.pathname.startsWith('/teams')?'rescue-teams':location.pathname.startsWith('/resources')?'shelters':'shelters';
 const [tab,setTab]=useState(routeTab);const [items,setItems]=useState([]);
 useEffect(()=>{API.get(`operations/${tab}`).then(r=>setItems(r.data.data||[])).catch(()=>setItems([]))},[tab]);
 const sections={shelters:'Safe Zones & Emergency Resources',hospitals:'Hospitals & Medical Capacity',resources:'Resource Requests','missing-persons':'Missing Persons','rescue-teams':'Active Rescue Teams'};
 const statusLabel=item=>item.availabilityStatus||item.status||item.availability||'Available';
 return <div className="command-page"><div className="page-heading"><div><p className="eyebrow">Response network</p><h1>{sections[tab]||'Operations'}</h1></div></div>
  <div className="card" style={{padding:'8px',display:'flex',gap:'6px',overflowX:'auto',marginBottom:'12px'}}>{Object.keys(sections).map(t=><button key={t} onClick={()=>setTab(t)} className="secondary-button" style={{whiteSpace:'nowrap',borderColor:tab===t?'rgba(249,115,22,.38)':'var(--border)',background:tab===t?'rgba(249,115,22,.12)':'transparent',color:tab===t?'#FDBA74':'#94A3B8'}}>{sections[t]}</button>)}</div>
  <div className="action-grid" style={{gridTemplateColumns:'repeat(3,minmax(0,1fr))'}}>{items.map((item,index)=><article key={item._id||index} className="card" style={{padding:'16px'}}><div style={{display:'flex',justifyContent:'space-between',gap:'12px'}}><strong>{item.name||item.requestId||item.caseId||item.category}</strong><span className={`status-pill ${String(statusLabel(item)).toLowerCase().includes('unavailable')?'danger':'success'}`}>{statusLabel(item)}</span></div>{item.availableBeds!=null&&<div className="metric-value" style={{marginTop:'20px',color:'#60A5FA'}}>{item.availableBeds}<small style={{fontSize:'11px',color:'#94A3B8',marginLeft:'6px'}}>beds</small></div>}{item.capacity!=null&&<div className="metric-value" style={{marginTop:'20px'}}>{Math.max(0,item.capacity-(item.occupancy||0))}<small style={{fontSize:'11px',color:'#94A3B8',marginLeft:'6px'}}>spaces available</small></div>}<p style={{margin:'14px 0 0',fontSize:'11px',color:'#94A3B8'}}>Updated {item.updatedAt?new Date(item.updatedAt).toLocaleString():item.lastConfirmedAt?new Date(item.lastConfirmedAt).toLocaleString():'Unknown'}</p></article>)}{items.length===0&&<p className="card empty-state" style={{gridColumn:'1/-1'}}>No records are available yet. Demonstration data is not displayed as live information.</p>}</div>
 </div>
}