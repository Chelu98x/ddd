import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Crosshair, MapPin, Radio, ShieldAlert, Siren, UserRound } from 'lucide-react';
import { API, APIAuth } from '../../../global/http';

export default function Dashboard() {
  const [reports, setReports] = useState([]);
  const [shelters, setShelters] = useState([]);
  const [profile, setProfile] = useState(null);
  const [position, setPosition] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      API.get('emergency/reports?limit=20'),
      API.get('operations/shelters'),
      localStorage.getItem('token') ? APIAuth.get('user/my-profile') : Promise.resolve(null)
    ]).then(([reportResult, shelterResult, profileResult]) => {
      setReports(reportResult.status === 'fulfilled' ? reportResult.value.data.data || [] : []);
      setShelters(shelterResult.status === 'fulfilled' ? shelterResult.value.data.data || [] : []);
      setProfile(profileResult?.status === 'fulfilled' ? profileResult.value.data.data || null : null);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (point) => setPosition(`${point.coords.latitude.toFixed(4)}, ${point.coords.longitude.toFixed(4)}`),
      () => setPosition('Location unavailable'),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  const activeReports = useMemo(() => reports.filter((report) => report.status !== 'Resolved' && report.status !== 'Rejected'), [reports]);

  return (
    <div className="command-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Personal operations</p>
          <h1>Good day{profile?.userName ? `, ${profile.userName}` : ''}</h1>
        </div>
        <Link to="/emergency/sos" className="danger-button"><Siren size={16}/>Send emergency SOS</Link>
      </div>

      <section className="metric-grid" aria-label="Emergency overview">
        {[
          { icon: Radio, label: 'My recent reports', value: loading ? '—' : activeReports.length, detail: 'Active submissions' },
          { icon: Building2, label: 'Safe shelters', value: loading ? '—' : shelters.length, detail: 'Registered locations' },
          { icon: Crosshair, label: 'Current location', value: position ? 'GPS' : '—', detail: position || 'Detecting position' },
          { icon: ShieldAlert, label: 'Safety state', value: activeReports.length ? 'Alert' : 'Normal', detail: `${activeReports.length} active reports nearby` }
        ].map(({ icon: Icon, label, value, detail }) =>
          <article className="card metric" key={label}>
            <div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={16}/></span></div>
            <div className="metric-value">{value}</div>
            <div className="metric-detail">{detail}</div>
          </article>
        )}
      </section>

      <section className="action-grid" style={{marginTop:'12px'}}>
        <Link to="/emergency/sos" className="card action-card">
          <Siren size={20} color="#F87171"/><strong>Emergency SOS</strong>
          <p>Share your GPS position and immediate assistance needs.</p>
        </Link>
        <Link to="/report" className="card action-card">
          <Radio size={20} color="#60A5FA"/><strong>Report a flood</strong>
          <p>Submit an incident with location, severity, and media.</p>
        </Link>
        <Link to="/map" className="card action-card">
          <MapPin size={20} color="#22C55E"/><strong>Find nearby shelter</strong>
          <p>View shelter, hospital, and rescue locations on the live map.</p>
        </Link>
      </section>

      <section className="card" style={{marginTop:'12px'}}>
        <div style={{padding:'14px 14px 10px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div><p className="eyebrow">Recent activity</p><strong style={{display:'block',marginTop:'7px'}}>Submitted reports</strong></div>
          <Link to="/report" className="secondary-button">New report</Link>
        </div>
        {loading ? <div className="empty-state"><span className="skeleton" style={{width:'70%',height:'40px'}}/></div> :
          reports.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Report</th><th>Category</th><th>Severity</th><th>Status</th></tr></thead><tbody>
            {reports.slice(0,8).map((report) =>
              <tr key={report._id}><td><b>{report.reportId}</b></td><td>{report.category}</td><td>{report.severity}</td><td><span className={`status-pill ${report.status === 'Resolved' ? 'success' : report.status === 'Rejected' ? 'danger' : 'warning'}`}>{report.status}</span></td></tr>
            )}
          </tbody></table></div> : <div className="empty-state"><div><UserRound size={22}/><p>No reports have been submitted yet.</p></div></div>
        }
      </section>
    </div>
  );
}
