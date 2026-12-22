import { useEffect, useState } from 'react';
import { db } from '../../offline/db';
import { socket } from '../../services/socket';

export default function EmergencyChat(){
 const [room,setRoom]=useState('community');const [text,setText]=useState('');const [messages,setMessages]=useState([]);
 const [online,setOnline]=useState(navigator.onLine);
 const [channelQuery,setChannelQuery]=useState('');
 useEffect(()=>{const up=()=>setOnline(true);const down=()=>setOnline(false);window.addEventListener('online',up);window.addEventListener('offline',down);return()=>{window.removeEventListener('online',up);window.removeEventListener('offline',down)}},[]);
 useEffect(()=>{db.messages.where('roomId').equals(room).reverse().sortBy('createdAt').then(v=>setMessages(v.reverse()));socket.emit('chat:join',room);socket.on('chat:message',m=>{if(m.roomId===room){setMessages(v=>[...v,m]);db.messages.put({...m,status:'delivered'})}});return()=>{socket.emit('chat:leave',room);socket.off('chat:message')}},[room]);
 const send=async()=>{if(!text.trim())return;const msg={messageId:crypto.randomUUID(),roomId:room,text:text.trim(),createdAt:new Date().toISOString(),status:navigator.onLine?'sending':'pending-local'};await db.messages.put(msg);setMessages(v=>[...v,msg]);setText('');if(navigator.onLine)socket.emit('chat:message',msg,ack=>{if(ack?.delivered)db.messages.update(msg.messageId,{status:'delivered'})})};
 useEffect(()=>{const sync=()=>db.messages.where('status').notEqual('delivered').toArray().then(list=>list.forEach(m=>socket.emit('chat:message',m,ack=>ack?.delivered&&db.messages.update(m.messageId,{status:'delivered'}))));window.addEventListener('online',sync);return()=>window.removeEventListener('online',sync)},[]);
 return <div className="command-page"><div className="page-heading"><div><p className="eyebrow">Emergency messaging</p><h1>Community channels</h1></div><span className={`status-pill ${online?'success':'warning'}`}>{online?'Socket connected':'Offline — saved locally'}</span></div>
  <section className="card" style={{height:'calc(100vh - 170px)',minHeight:'520px',display:'grid',gridTemplateColumns:'260px minmax(0,1fr)',overflow:'hidden'}}>
   <aside style={{borderRight:'1px solid var(--border)',background:'#111827',padding:'12px'}}>
    <div className="field"><span>Search channels</span><input value={channelQuery} placeholder="Find channel" onChange={e=>setChannelQuery(e.target.value)}/></div>
    <p className="eyebrow" style={{margin:'18px 8px 8px'}}>Channels</p>
    {['community','rescue','announcements'].filter(r=>r.includes(channelQuery.trim().toLowerCase())).map(r=><button key={r} onClick={()=>setRoom(r)} className="secondary-button" style={{width:'100%',justifyContent:'flex-start',marginBottom:'6px',borderColor:room===r?'rgba(239,68,68,.35)':'var(--border)',background:room===r?'rgba(239,68,68,.12)':'transparent',color:room===r?'#FCA5A5':'#94A3B8'}}>{r}</button>)}
    <div style={{position:'absolute',bottom:'28px',left:'26px',fontSize:'10px',color:'#64748B'}}>Socket messages only. Group data is not stored by a server yet.</div>
   </aside>
   <div style={{display:'flex',flexDirection:'column',minWidth:0}}>
    <header style={{height:'54px',display:'flex',alignItems:'center',borderBottom:'1px solid var(--border)',padding:'0 16px'}}><b style={{textTransform:'capitalize'}}>{room}</b><span style={{marginLeft:'8px',color:'#94A3B8',fontSize:'11px'}}>Emergency channel</span></header>
    <div style={{flex:1,overflowY:'auto',padding:'16px'}}>
     {messages.map(m=><article key={m.messageId} style={{maxWidth:'72%',border:'1px solid var(--border)',borderRadius:'10px',background:'#111827',padding:'10px 12px',marginBottom:'8px'}}><p style={{fontSize:'13px',margin:0,color:'#E2E8F0'}}>{m.text}</p><p style={{fontSize:'9px',margin:'6px 0 0',color:'#94A3B8'}}>{new Date(m.createdAt).toLocaleTimeString()} · {m.status==='pending-local'?'Pending local delivery':m.status}</p></article>)}
     {messages.length===0&&<div className="empty-state"><div><b>No messages</b><p>Start an emergency channel update.</p></div></div>}
    </div>
    <div style={{display:'flex',gap:'8px',borderTop:'1px solid var(--border)',padding:'12px'}}>
     <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder={online?'Write a message':'Message will remain pending locally'} style={{flex:1,minWidth:0,border:'1px solid var(--border)',borderRadius:'8px',background:'#111827',color:'#F8FAFC',padding:'10px 12px',outline:'none'}}/>
     <button onClick={send} className="primary-button">Send</button>
    </div>
   </div>
  </section>
 </div>
}