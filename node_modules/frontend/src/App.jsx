import { useEffect, useState } from "react";
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { Provider } from "react-redux";
import store from "../global/STORE/store";
import Home from "./pages/home/Home";
import Login from "./pages/auth/login/Login";
import Register from "./pages/auth/register/Register";
import ForgotPassword from "./pages/auth/forgotpassword/ForgotPassword";
import VerifyOtp from "./pages/auth/verifyOtp/VerifyOtp";
import ResetPassword from "./pages/auth/resetPassword/ResetPassword";
import MyProfile from "./pages/profile/MyProfile";
import LiveMap from "./pages/map/LiveMap";
import EmergencyReport from "./pages/emergency/EmergencyReport";
import SOS from "./pages/emergency/SOS";
import Operations from "./pages/operations/Operations";
import EarthquakeAlerts from "./pages/alerts/EarthquakeAlerts";
import EmergencyChat from "./pages/chat/EmergencyChat";
import CommandCenter from "./pages/admin/CommandCenter";
import { syncOfflineQueues } from "./offline/syncQueues";
import Dashboard from "./pages/dashboard/Dashboard";
import { Toaster } from "react-hot-toast";
import {
  Bell, ChevronLeft, ChevronRight, LayoutDashboard, Map, Menu,
  MessageSquare, Radio, Shield, ShieldAlert, Siren, Users, X
} from "lucide-react";

function Layout() {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sidebar-collapsed') === 'true');
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => { setOnline(true); syncOfflineQueues() };
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    if (navigator.onLine) syncOfflineQueues();
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off)
    }
  }, []);
  const toggleSidebar = () => {
    setCollapsed(value => {
      localStorage.setItem('sidebar-collapsed', String(!value));
      return !value;
    });
  };
  const links = [
    { label:'Overview', path:'/', icon:LayoutDashboard },
    { label:'Dashboard', path:'/dashboard', icon:Shield },
    { label:'Live map', path:'/map', icon:Map },
    { label:'Report incident', path:'/report', icon:Radio },
    { label:'SOS request', path:'/emergency/sos', icon:ShieldAlert },
    { label:'Rescue operations', path:'/teams', icon:Users },
    { label:'Community', path:'/chat', icon:MessageSquare }
  ];
  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC]">
      <aside className={`app-sidebar ${collapsed ? 'is-collapsed' : ''} ${open ? 'is-open' : ''}`}>
        <Link to="/" className="brand">
          <span className="brand-mark"><Shield size={19}/></span>
          <span className="brand-copy"><b>FLOODRESCUE</b><small>Emergency operations</small></span>
        </Link>
        <nav className="side-nav" aria-label="Primary navigation">
          {links.map(({label,path,icon:Icon}) =>
            <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)} className={({isActive}) => `side-link ${isActive ? 'active' : ''}`} title={collapsed ? label : undefined}>
              <Icon size={18}/><span>{label}</span>
            </NavLink>
          )}
        </nav>
        <div className="sidebar-footer">
          <div className={`network-status ${online ? 'online' : ''}`}><span/><b>{online ? 'Systems online' : 'Offline mode'}</b></div>
          <button type="button" className="collapse-button" onClick={toggleSidebar} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <ChevronRight size={16}/> : <ChevronLeft size={16}/>}
          </button>
        </div>
      </aside>
      <button type="button" className="mobile-menu" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={20}/></button>
      {open && <button type="button" className="sidebar-backdrop" onClick={() => setOpen(false)} aria-label="Close navigation"/>}
      <div className={`app-main ${collapsed ? 'is-collapsed' : ''}`}>
        <header className="topbar">
          <div className="topbar-status"><span className={online ? 'live-dot' : 'live-dot offline'}/>{online ? 'Live operations' : 'Offline — local queue active'}</div>
          <div className="topbar-actions">
            <button type="button" className="icon-button" aria-label="Notifications"><Bell size={17}/></button>
            <Link to="/login" className="sign-in">Sign in</Link>
            <Link to="/emergency/sos" className="sos-button"><Siren size={16}/>Emergency SOS</Link>
          </div>
        </header>
        <main className="page-main">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/map" element={<LiveMap />} />
        <Route path="/report" element={<EmergencyReport />} />
        <Route path="/emergency/sos" element={<SOS />} />
        <Route path="/operations/*" element={<Operations />} />
        <Route path="/teams" element={<Operations />} />
        <Route path="/resources" element={<Operations />} />
        <Route path="/alerts" element={<EarthquakeAlerts />} />
        <Route path="/chat" element={<EmergencyChat />} />
        <Route path="/admin" element={<CommandCenter />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/profile" element={<MyProfile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
        </main>
      </div>
      <Toaster position="bottom-right" toastOptions={{ style:{background:'#172033',color:'#F8FAFC',border:'1px solid rgba(148,163,184,.18)',fontSize:'13px'} }}/>
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </Provider>
  );
}
