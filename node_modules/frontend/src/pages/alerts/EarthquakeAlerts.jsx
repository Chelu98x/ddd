import { useState } from 'react';
import { AlertTriangle, CloudRain, Radio, Waves } from 'lucide-react';

const sampleAlerts=[
  {id:'WX-2041',level:'Critical',title:'Flash flood risk',area:'Low-lying river communities',source:'Official weather warning',time:'Updated 12 minutes ago',icon:Waves},
  {id:'WX-2040',level:'Warning',title:'Heavy rainfall expected',area:'Northern and western districts',source:'Official weather advisory',time:'Updated 38 minutes ago',icon:CloudRain},
  {id:'WX-2039',level:'Watch',title:'River water level rising',area:'Downstream floodplain',source:'Hydrological station',time:'Updated 1 hour ago',icon:Radio}
];

export default function EarthquakeAlerts(){
  const [active,setActive]=useState('All');
  const items=sampleAlerts.filter(a=>active==='All'||a.level===active);
  return <main className="min-h-screen bg-[#050505] px-4 pb-16 pt-28 text-white">
    <div className="mx-auto max-w-[1500px]">
      <p className="text-xs font-black uppercase tracking-[.22em] text-orange-400">Official information</p>
      <h1 className="mt-3 text-4xl font-black">Flood alerts & warnings</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-400">Alerts shown here must be sourced from an authority or trusted weather/hydrological provider. Community reports are displayed separately on the live map.</p>
      <div className="mt-7 flex gap-2">{['All','Critical','Warning','Watch'].map(v=><button key={v} onClick={()=>setActive(v)} className={`rounded-full border px-4 py-2.5 text-sm font-bold ${active===v?'border-orange-400/30 bg-orange-400 text-black':'border-white/[0.08] text-gray-400'}`}>{v}</button>)}</div>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map(({icon:Icon,...a})=>{const red=a.level==='Critical';return <article key={a.id} className={`qc-card rounded-2xl p-5 ${red?'border-red-400/25':'border-white/[0.08]'}`}><div className="flex items-start justify-between"><span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase ${red?'bg-red-500 text-white':a.level==='Warning'?'bg-orange-400 text-black':'bg-blue-400 text-black'}`}>{a.level}</span><Icon className={red?'text-red-400':'text-orange-400'} size={22}/></div><h2 className="mt-6 text-xl font-black">{a.title}</h2><p className="mt-2 text-sm text-gray-400">{a.area}</p><div className="mt-5 border-t border-white/[0.07] pt-4"><p className="text-xs text-gray-500">{a.source}</p><p className="mt-1 text-xs text-gray-600">{a.time}</p></div></article>})}
      </div>
      <div className="mt-6 flex items-start gap-3 rounded-xl border border-orange-400/15 bg-orange-400/[0.05] p-4 text-sm text-orange-200"><AlertTriangle className="shrink-0" size={18}/><p>Configure a trusted weather or river-level provider before publishing production alerts. This screen is an integration-ready warning layout, not an asserted live feed.</p></div>
    </div>
  </main>;
}
