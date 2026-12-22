import { useEffect, useState } from 'react';
import { Camera, Crosshair, Send } from 'lucide-react';
import { APIAuth } from '../../../global/http';
import { db } from '../../offline/db';
import toast from 'react-hot-toast';

const categories=['Flooded roads','Houses submerged','Missing persons','People trapped','Damaged bridges','Landslides','Blocked roads','Electricity hazards','Water contamination','Food and medicine shortage','Other emergency'];

export default function EmergencyReport(){
 const [form,setForm]=useState({title:'',category:'',description:'',severity:'critical',address:'',affectedPeople:0,injuredPeople:0,rescueRequired:true,contactInfo:''});
 const [position,setPosition]=useState(null);const [files,setFiles]=useState([]);const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);
 const gps=()=>navigator.geolocation?.getCurrentPosition(p=>setPosition({latitude:p.coords.latitude,longitude:p.coords.longitude}),()=>setMessage('Location unavailable — enable GPS or retry.'),{enableHighAccuracy:true,timeout:10000,maximumAge:30000});
 useEffect(()=>{gps()},[]);
 const submit=async(e)=>{e.preventDefault();if(!position){toast.error('Enable GPS before submitting');return setMessage('Location is still loading. Please enable GPS and retry.')};if(!form.category){toast.error('Choose an incident category');return setMessage('Choose what happened.')};setBusy(true);const fd=new FormData();fd.append('title',form.title||form.category);Object.entries(form).forEach(([k,v])=>fd.append(k,v));fd.append('longitude',position.longitude);fd.append('latitude',position.latitude);files.forEach(f=>fd.append('media',f));try{if(!navigator.onLine){await db.reports.add({localId:crypto.randomUUID(),status:'pending-local',createdAt:new Date(),payload:{form,position},mediaPending:files.length>0});toast(files.length?'Report text saved; media is not retained offline':'Report saved locally and pending synchronization',{icon:'!'});setMessage(files.length?'Saved offline as text only. Media attachments are not retained until connectivity returns.':'Saved offline. Responder delivery is pending network connectivity.')}else{const data=await APIAuth.post('emergency/reports',fd);toast.success(`Report submitted: ${data.data.data.reportId}`);setMessage(`Submitted. Report ID: ${data.data.data.reportId}`);setForm({title:'',category:'',description:'',severity:'critical',address:'',affectedPeople:0,injuredPeople:0,rescueRequired:true,contactInfo:''});setFiles([])}}catch{await db.reports.add({localId:crypto.randomUUID(),status:'pending-local',createdAt:new Date(),payload:{form,position},mediaPending:files.length>0});toast.error('Delivery not confirmed');setMessage(files.length?'Delivery not confirmed. Text saved locally; media attachments could not be queued.':'Not confirmed. Saved for retry; responders have not received it yet.')}finally{setBusy(false)}};
 return <div className="command-page"><div style={{maxWidth:'920px',margin:'0 auto'}}>
  <div className="page-heading"><div><p className="eyebrow">Citizen incident report</p><h1>What happened?</h1></div><span className={`status-pill ${position?'success':'warning'}`}>{position?'GPS location captured':'GPS required'}</span></div>
  <form onSubmit={submit} className="card form-card">
   <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:'8px'}}>
    {categories.map(c=><button type="button" key={c} onClick={()=>setForm({...form,category:c,title:c})} style={{minHeight:'58px',textAlign:'left',border:`1px solid ${form.category===c?'rgba(249,115,22,.55)':'var(--border)'}`,borderRadius:'8px',background:form.category===c?'rgba(249,115,22,.10)':'#111827',color:form.category===c?'#FDBA74':'#CBD5E1',padding:'10px 12px',fontSize:'12px',fontWeight:800,cursor:'pointer'}}>{c}</button>)}
   </div>
   <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:'12px',marginTop:'14px'}}>
    <div className="field"><span>Severity</span><select value={form.severity} onChange={e=>setForm({...form,severity:e.target.value})}><option value="critical">Life threatening</option><option value="high">Needs help soon</option><option value="medium">Serious</option><option value="low">Not urgent</option></select></div>
    <div className="field"><span>Location</span><button type="button" onClick={gps} className="secondary-button" style={{height:'43px'}}><Crosshair size={15}/>{position?'Location captured':'Retry GPS'}</button></div>
   </div>
   <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:'12px',marginTop:'14px'}}>
    <div className="field"><span>Approximate address or landmark</span><input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} maxLength={200} placeholder="Street, area, or visible landmark"/></div>
    <div className="field"><span>Emergency contact</span><input value={form.contactInfo} onChange={e=>setForm({...form,contactInfo:e.target.value})} maxLength={100} placeholder="Phone number or radio call sign"/></div>
   </div>
   <div className="field" style={{marginTop:'14px'}}><span>Incident description</span><textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={4} maxLength={4000} placeholder="People trapped, visible danger, current conditions..."/></div>
   <div className="field" style={{marginTop:'14px'}}><span>Photos or video</span><label className="secondary-button" style={{justifyContent:'flex-start',cursor:'pointer',height:'43px'}}><Camera size={16}/>{files.length?`${files.length} file(s) selected`:'Attach evidence'}<input type="file" accept="image/*,video/*" capture="environment" multiple onChange={e=>setFiles([...e.target.files])} style={{display:'none'}}/></label></div>
   <button disabled={busy} className="primary-button" style={{width:'100%',height:'48px',marginTop:'16px'}}><Send size={17}/>{busy?'Submitting…':'Submit emergency report'}</button>
   {message&&<p className="status-pill warning" style={{marginTop:'14px',padding:'9px 10px',lineHeight:1.5,whiteSpace:'normal'}}>{message}</p>}
  </form>
 </div></div>
}
