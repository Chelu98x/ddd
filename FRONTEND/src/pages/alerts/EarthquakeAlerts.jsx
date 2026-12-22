import { useEffect, useState } from 'react';
import { AlertTriangle, Radio } from 'lucide-react';
import { API } from '../../../global/http';

export default function EarthquakeAlerts() {
  const [active, setActive] = useState('All');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('intelligence/earthquakes?region=nepal&minMagnitude=4')
      .then((response) => setItems(response.data.data || []))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Official earthquake data is unavailable'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = items.filter((item) => {
    const magnitude = Number(item.magnitude || 0);
    if (active === 'Strong') return magnitude >= 6;
    if (active === 'Significant') return magnitude >= 5 && magnitude < 6;
    return true;
  });

  return (
    <div className="command-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Official information</p>
          <h1>Seismic and disaster alerts</h1>
        </div>
      </div>
      <p style={{maxWidth:'720px',color:'#94A3B8',fontSize:'13px',lineHeight:1.7}}>
        Earthquake events shown here come from the configured USGS-backed intelligence feed. This is not a flood prediction or emergency alert subscription.
      </p>
      <div style={{display:'flex',gap:'8px',margin:'18px 0'}}>
        {['All','Strong','Significant'].map((value) =>
          <button key={value} type="button" onClick={() => setActive(value)} className="secondary-button"
            style={{borderColor:active === value ? 'rgba(249,115,22,.38)' : 'var(--border)',color:active === value ? '#FDBA74' : '#94A3B8'}}>
            {value}
          </button>
        )}
      </div>
      {loading && <div className="card empty-state"><span className="skeleton" style={{width:'45%',height:'44px'}}/></div>}
      {error && <div className="card empty-state"><div><AlertTriangle size={22} color="#F87171"/><p>{error}</p></div></div>}
      {!loading && !error && (
        <div className="action-grid" style={{gridTemplateColumns:'repeat(3,minmax(0,1fr))'}}>
          {filtered.map((event) => {
            const magnitude = Number(event.magnitude || 0);
            return (
              <article className="card" style={{padding:'16px'}} key={event._id || event.externalId}>
                <div style={{display:'flex',justifyContent:'space-between'}}>
                  <span className={`status-pill ${magnitude >= 6 ? 'danger' : magnitude >= 5 ? 'warning' : 'success'}`}>M {magnitude.toFixed(1)}</span>
                  <Radio size={18} color="#94A3B8"/>
                </div>
                <h2 style={{margin:'18px 0 6px',fontSize:'15px'}}>{event.place || 'USGS reported event'}</h2>
                <p style={{margin:0,color:'#94A3B8',fontSize:'12px'}}>
                  Depth {event.depthKm ?? 'Unknown'} km · {event.occurredAt ? new Date(event.occurredAt).toLocaleString() : 'Time unavailable'}
                </p>
                {event.sourceUrl && <a href={event.sourceUrl} target="_blank" rel="noreferrer" style={{display:'inline-block',marginTop:'14px',color:'#60A5FA',fontSize:'11px',fontWeight:800}}>View official USGS source</a>}
              </article>
            );
          })}
          {filtered.length === 0 && <div className="card empty-state" style={{gridColumn:'1/-1'}}>No matching events have been synchronized from the configured source.</div>}
        </div>
      )}
    </div>
  );
}
