import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Activity, MapPin, ShieldCheck, Radio, Users, Building2, Siren } from 'lucide-react';
import { API } from '../../../global/http';

export default function Home(){
 const [reports,setReports]=useState([]);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{API.get('emergency/reports?limit=4').then(r=>{setReports(r.data.data||[]);setLoading(false)}).catch(()=>setLoading(false))},[]);
 const activeRequests=useMemo(()=>reports.filter(r=>r.status!=='Resolved').length,[reports]);
 return <main className="overflow-hidden bg-[#050505] text-white">
  <section className="relative min-h-[760px] overflow-hidden border-b border-white/[0.06] pt-16">
   <div className="qc-grid absolute inset-0"/>
   <div className="absolute left-[58%] top-16 h-[420px] w-[420px] rounded-full bg-amber-500/[0.08] blur-[100px]"/>
   <div className="relative mx-auto grid max-w-[1500px] items-center gap-12 px-5 py-16 lg:min-h-[700px] lg:grid-cols-[1.05fr_.95fr] lg:px-8">
    <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.7}}>
     <div className="inline-flex items-center gap-2 rounded-full border border-green-400/20 bg-green-400/[0.07] px-4 py-2 text-xs font-bold text-green-400"><span className="qc-orb h-2 w-2 rounded-full bg-green-400"/>Monitoring flood conditions</div>
     <h1 className="mt-7 max-w-3xl text-[clamp(3.3rem,7vw,6.8rem)] font-black leading-[.92] tracking-[-0.065em]">Respond Faster.<br/><span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">Save More Lives.</span></h1>
     <p className="mt-7 max-w-2xl text-base leading-7 text-gray-400 md:text-lg">Real-time flood reporting, rescue coordination, offline emergency messaging, and shelter discovery — in one connected platform.</p>
     <div className="mt-9 flex flex-wrap gap-3">
      <Link to="/map" className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 px-6 py-4 text-sm font-black text-black transition hover:-translate-y-0.5">Explore live map <ArrowRight size={18}/></Link>
      <Link to="/report" className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-6 py-4 text-sm font-black text-white transition hover:border-red-400/40 hover:bg-red-500/10"><Siren size={18} className="text-red-500"/>Report emergency</Link>
     </div>
     <div className="mt-10 grid max-w-2xl grid-cols-3 divide-x divide-white/[0.08] border-y border-white/[0.07] py-5">
      {[['24/7','Disaster monitoring'],['Real-time','Incident reports'],['Connected','Rescue network']].map(([value,label])=><div key={label} className="px-3 first:pl-0 md:px-6"><b className="text-lg md:text-xl">{value}</b><p className="mt-1 text-[11px] text-gray-500 md:text-xs">{label}</p></div>)}
     </div>
     <p className="mt-5 text-xs font-semibold text-gray-500">Built for communities. Powered by people.</p>
    </motion.div>
    <motion.div initial={{opacity:0,x:24}} animate={{opacity:1,x:0}} transition={{duration:.8,delay:.12}} className="qc-card qc-glow relative rounded-[28px] p-3 md:p-5">
     <div className="flex items-center justify-between border-b border-white/[0.07] px-2 pb-4">
      <div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-amber-500">National overview</p><h2 className="mt-1 text-lg font-black">Live Disaster Intelligence</h2></div>
      <div className="flex items-center gap-2 rounded-full border border-green-400/15 bg-green-400/[0.06] px-3 py-1.5 text-[10px] font-bold text-green-400"><span className="qc-orb h-1.5 w-1.5 rounded-full bg-green-400"/>LIVE</div>
     </div>
     <div className="mt-4 grid grid-cols-2 gap-3">
      {[{icon:Activity,label:'Flood reports',value:loading?'—':reports.length,color:'text-blue-400'},{icon:Radio,label:'Active reports',value:loading?'—':activeRequests,color:'text-red-400'},{icon:Users,label:'Rescue teams',value:'Network',color:'text-green-400'},{icon:Building2,label:'Safe locations',value:'Mapped',color:'text-green-400'}].map(({icon:Icon,label,value,color})=><div key={label} className="rounded-2xl border border-white/[0.07] bg-black/20 p-4"><Icon size={16} className={color}/><p className="mt-3 text-[10px] uppercase tracking-wider text-gray-500">{label}</p><b className="mt-1 block text-xl">{value}</b></div>)}
     </div>
     <div className="mt-3 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#080a09] p-4">
      <div className="flex items-center justify-between"><p className="text-xs font-bold">Regional flood conditions</p><span className="text-[10px] text-green-400">Community & official</span></div>
      <div className="relative mt-4 h-28 overflow-hidden rounded-xl bg-[#0d120f] qc-grid">
       <div className="absolute left-[18%] top-[58%] h-3 w-3 rounded-full bg-red-500 shadow-[0_0_18px_#ef4444]"/><div className="absolute left-[48%] top-[36%] h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_16px_#f59e0b]"/><div className="absolute left-[72%] top-[62%] h-2 w-2 rounded-full bg-green-400 shadow-[0_0_14px_#22c55e]"/>
       <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 112" fill="none"><path d="M0 92 C55 88,72 72,108 78 S170 42,206 58 S265 28,300 42 S350 70,400 32" stroke="#22c55e" strokeOpacity=".7" strokeWidth="2"/><path d="M0 92 C55 88,72 72,108 78 S170 42,206 58 S265 28,300 42 S350 70,400 32" stroke="#22c55e" strokeOpacity=".15" strokeWidth="8"/></svg>
      </div>
     </div>
     <div className="mt-3 grid grid-cols-[1fr_auto] gap-3">
      <div className="rounded-2xl border border-white/[0.07] p-3"><p className="text-[10px] text-gray-500">Latest flood reports</p>{reports.slice(0,2).map(r=><div key={r._id} className="mt-2 flex items-center justify-between text-xs"><span className="max-w-[180px] truncate text-gray-300">{r.title}</span><b className="text-red-400">{r.severity}</b></div>)}{reports.length===0&&!loading&&<p className="mt-2 text-xs text-gray-500">No reports received yet.</p>}</div>
      <Link to="/alerts" className="flex w-24 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] text-xs font-bold text-amber-400">View alerts</Link>
     </div>
    </motion.div>
   </div>
  </section>
  <section className="bg-[#080a09] px-5 py-20 lg:px-8"><div className="mx-auto max-w-[1500px]"><div className="flex items-end justify-between gap-6"><div><p className="text-xs font-black uppercase tracking-[.22em] text-amber-500">Response network</p><h2 className="mt-3 text-3xl font-black md:text-5xl">Preparedness at every stage.</h2></div><Link to="/map" className="hidden text-sm font-bold text-gray-400 hover:text-white md:block">Open operations map →</Link></div><div className="mt-10 grid gap-4 md:grid-cols-3">{[{n:'01',title:'Report',text:'Share a category, location, and urgent detail.',icon:Radio},{n:'02',title:'Coordinate',text:'Verified incidents connect with the nearest response teams.',icon:Users},{n:'03',title:'Recover',text:'Track shelters, resources, and verified status updates.',icon:ShieldCheck}].map(({n,title,text,icon:Icon})=><motion.div key={n} whileHover={{y:-6}} className="qc-card rounded-2xl p-6"><div className="flex items-center justify-between"><span className="text-xs font-black text-amber-500">{n}</span><Icon className="text-gray-500" size={20}/></div><h3 className="mt-10 text-xl font-black">{title}</h3><p className="mt-3 max-w-xs text-sm leading-6 text-gray-400">{text}</p></motion.div>)}</div></div></section>
  <section className="border-t border-white/[0.06] px-5 py-16 lg:px-8"><div className="mx-auto grid max-w-[1500px] gap-6 md:grid-cols-3"><div className="rounded-2xl border border-red-400/15 bg-red-400/[0.04] p-6"><Siren className="text-red-400"/><h3 className="mt-5 font-black">Emergency SOS</h3><p className="mt-2 text-sm text-gray-400">Send GPS and immediate assistance needs quickly.</p><Link to="/emergency/sos" className="mt-5 inline-block text-xs font-black text-red-400">OPEN SOS →</Link></div><div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6"><MapPin className="text-amber-400"/><h3 className="mt-5 font-black">Live map</h3><p className="mt-2 text-sm text-gray-400">View incidents, shelters, hospitals, and rescue activity.</p><Link to="/map" className="mt-5 inline-block text-xs font-black text-amber-400">EXPLORE →</Link></div><div className="rounded-2xl border border-green-400/15 bg-green-400/[0.04] p-6"><ShieldCheck className="text-green-400"/><h3 className="mt-5 font-black">Community channels</h3><p className="mt-2 text-sm text-gray-400">Offline-first queues and synchronized emergency chat.</p><Link to="/chat" className="mt-5 inline-block text-xs font-black text-green-400">JOIN CHAT →</Link></div></div></section>
 </main>
}
