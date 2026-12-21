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
import { Bell, Menu, Shield, Siren, X } from "lucide-react";

function Layout() {
  const [open, setOpen] = useState(false);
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
  const links = [['Home','/'],['Live Map','/map'],['Report Incident','/report'],['Rescue Teams','/teams'],['Resources','/resources'],['Community','/chat']];
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[1000] border-b border-white/[0.07] bg-[#050505]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1500px] items-center px-4 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/25 bg-amber-400/10 text-amber-400"><Shield size={18}/></span>
            <div>
              <b className="block leading-none text-white">FLOODCONNECT</b>
              <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.18em] text-gray-500">Disaster response</span>
            </div>
          </Link>
          <nav className="mx-auto hidden items-center gap-1 lg:flex">
            {links.map(([label, path]) =>
              <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => `rounded-lg px-2.5 py-2 text-xs font-bold xl:px-3 ${isActive ? 'text-amber-400' : 'text-gray-400 hover:text-white'}`}>{label}</NavLink>
            )}
          </nav>
          <div className="ml-auto hidden items-center gap-2 sm:flex">
            <div className="mr-1 flex items-center gap-2 text-[10px] font-bold text-green-400"><span className="qc-orb h-1.5 w-1.5 rounded-full bg-green-400"/>{online?'LIVE':'OFFLINE'}</div>
            <button className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] text-gray-400" aria-label="Notifications"><Bell size={16}/></button>
            <Link to="/login" className="rounded-lg px-3 py-2 text-xs font-bold text-gray-300 hover:text-white">Sign in</Link>
            <Link to="/emergency/sos" className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 px-4 py-2.5 text-xs font-black text-black"><Siren size={15}/>Emergency SOS</Link>
          </div>
          <button onClick={() => setOpen(v => !v)} className="ml-auto flex h-10 w-10 items-center justify-center border border-white/[0.08] text-white lg:hidden" aria-label="Open menu">
            {open?<X size={20}/>:<Menu size={20}/>}
          </button>
        </div>
        {open && <nav className="grid grid-cols-2 gap-2 border-t border-white/[0.07] bg-[#080a09] p-3 lg:hidden">
          {links.map(([label, path]) =>
            <Link key={path} onClick={() => setOpen(false)} to={path} className="rounded-lg border border-white/[0.07] px-3 py-3 text-sm font-bold text-gray-300">{label}</Link>
          )}
          <Link onClick={()=>setOpen(false)} to="/login" className="rounded-lg px-3 py-3 text-sm font-bold text-amber-400">Sign in</Link>
          <Link onClick={()=>setOpen(false)} to="/emergency/sos" className="rounded-lg bg-red-600 px-3 py-3 text-sm font-bold text-white">Emergency SOS</Link>
        </nav>}
      </header>
      <div className={`fixed bottom-4 left-4 z-[1100] rounded-full px-3 py-2 text-xs font-bold shadow-lg ${online ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
        {online ? 'Online' : 'Offline — queued submissions may not be delivered'}
      </div>
      <Routes>
        <Route path="/" element={<Home />} />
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
      <footer className="border-t border-white/[0.07] bg-[#080a09] px-5 py-12 text-white lg:px-8">
        <div className="mx-auto grid max-w-[1500px] gap-10 md:grid-cols-[1fr_auto]">
          <div><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/25 bg-amber-400/10 text-amber-400"><Shield size={18}/></span><b>FLOODCONNECT</b></div><p className="mt-4 max-w-md text-sm leading-6 text-gray-500">Real-time flood intelligence and community-powered emergency coordination.</p></div>
          <div className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm text-gray-400 md:grid-cols-4"><Link to="/map">Live Map</Link><Link to="/resources">Resources</Link><Link to="/chat">Community</Link><Link to="/report">Report Incident</Link><span>Privacy Policy</span><span>Terms</span><span>Contact</span><span>Emergency Resources</span></div>
        </div>
        <div className="mx-auto mt-10 flex max-w-[1500px] flex-col justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-gray-600 sm:flex-row"><span>© 2026 FloodConnect</span><b className="text-amber-500/80">Together, We Prepare. Together, We Survive.</b></div>
      </footer>
    </>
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
