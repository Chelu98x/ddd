import { useEffect, useRef, useState } from 'react';
import { Crosshair, MapPin, Send, ShieldAlert } from 'lucide-react';
import { APIAuth } from '../../../global/http';
import { db } from '../../offline/db';
import toast from 'react-hot-toast';

const categories=['I am trapped','I am injured','I need medical help','I need food and water','Someone is missing','I need evacuation','Other emergency'];

export default function SOS(){
 const [category,setCategory]=useState(categories[0]);const [message,setMessage]=useState('');const [contactInfo,setContactInfo]=useState('');const [position,setPosition]=useState(null);const [status,setStatus]=useState('');const [tracking,setTracking]=useState('');const [countdown,setCountdown]=useState(null);const timer=useRef(null);
 const captureLocation=()=>navigator.geolocation?.getCurrentPosition(p=>{setPosition({longitude:p.coords.longitude,latitude:p.coords.latitude});setStatus('Location captured automatically')},()=>setStatus('Location unavailable — move outside or enable GPS'),{enableHighAccuracy:true,timeout:10000,maximumAge:30000});
 useEffect(()=>{captureLocation()},[]);
 useEffect(()=>()=>clearInterval(timer.current),[]);
 const submit=async()=>{if(!position){toast.error('Location is required');return setStatus('Location is required')}const payload={category,message,contactInfo,coordinates:[position.longitude,position.latitude],localId:crypto.randomUUID(),createdAt:new Date()};if(!navigator.onLine){await db.sos.add({...payload,status:'pending-local'});toast('SOS queued locally. It will not reach responders until connection returns.',{icon:'!'});setStatus('Queued locally. Not delivered until connectivity returns.');return}try{const r=await APIAuth.post('emergency/sos',payload);setTracking(r.data.data.sosId);setStatus(`Server confirmed receipt. SOS ID: ${r.data.data.sosId}`);toast.success('SOS confirmed by the server')}catch{await db.sos.add({...payload,status:'failed-local'});toast.error('Delivery not confirmed');setStatus('Could not confirm delivery. Saved locally for retry.')}};
 const beginSOS=()=>{if(countdown!==null)return;setCountdown(5);let remaining=5;timer.current=setInterval(()=>{remaining-=1;setCountdown(remaining);if(remaining<=0){clearInterval(timer.current);timer.current=null;setCountdown(null);submit()}},1000)};
 const cancelSOS=()=>{clearInterval(timer.current);timer.current=null;setCountdown(null);setStatus('Emergency alert cancelled')};
 const track=async(e)=>{e.preventDefault();try{const r=await APIAuth.get(`emergency/sos/${tracking||e.target.track.value}`);setStatus(`Status: ${r.data.data.status}`)}catch{setStatus('SOS not found or tracking access unavailable')}};
 return <div className="command-page"><div style={{maxWidth:'760px',margin:'0 auto'}}>
  <div className="page-heading" style={{textAlign:'center',display:'block'}}>
   <p className="eyebrow">Immediate assistance</p><h1>Emergency SOS</h1>
  </div>
  <section className="card" style={{padding:'18px',textAlign:'center'}}>
   <button onClick={beginSOS} disabled={countdown!==null} aria-label="Send emergency SOS" style={{margin:'4px auto 10px',width:'170px',height:'170px',display:'grid',placeItems:'center',border:'8px solid rgba(239,68,68,.18)',borderRadius:'50%',background:'#EF4444',color:'#FFF',boxShadow:'0 18px 50px rgba(239,68,68,.22)',fontSize:'18px',fontWeight:900,cursor:'pointer'}}>
    {countdown!==null?<span><b style={{display:'block',fontSize:'48px',lineHeight:1}}>{countdown}</b><small>sending</small></span>:<span><Send size={24} style={{margin:'0 auto 8px'}}/>SEND SOS</span>}
   </button>
   {countdown!==null&&<button onClick={cancelSOS} className="secondary-button" style={{marginBottom:'8px'}}>Cancel emergency alert</button>}
  </section>
  <section className="card form-card" style={{marginTop:'12px'}}>
   <div className="field"><span>Emergency category</span><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></div>
   <div className="field" style={{marginTop:'14px'}}><span>Short description</span><textarea value={message} onChange={e=>setMessage(e.target.value)} rows={3} maxLength={300} placeholder="People trapped, visible danger, or landmark"/></div>
   <div className="field" style={{marginTop:'14px'}}><span>Emergency contact</span><input value={contactInfo} onChange={e=>setContactInfo(e.target.value)} maxLength={100} placeholder="Phone number or radio call sign"/></div>
   <button onClick={captureLocation} className="secondary-button" style={{marginTop:'14px',width:'100%'}}><Crosshair size={15}/>{position?'GPS captured':'Capture GPS location'}</button>
   {status&&<p className="status-pill warning" style={{marginTop:'14px',whiteSpace:'normal',lineHeight:1.5,padding:'9px 10px'}}>{status}</p>}
  </section>
  <form onSubmit={track} className="card" style={{marginTop:'12px',padding:'12px',display:'flex',gap:'8px'}}>
   <div className="field" style={{flex:1}}><span>SOS tracking ID</span><input name="track" placeholder="Enter SOS ID" defaultValue={tracking}/></div><button className="primary-button" style={{alignSelf:'flex-end'}}>Track</button>
  </form>
 </div></div>
}
