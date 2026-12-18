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
  const links = [['Map', '/map'], ['Report', '/report'], ['SOS', '/emergency/sos'], ['Chat', '/chat'], ['Teams', '/operations'], ['Alerts', '/alerts']];
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[1000] border-b border-slate-200/90 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1500px] items-center px-4 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-sm font-black text-white">QC</span>
            <div>
              <b className="block leading-none text-slate-950">QUAKECONNECT</b>
              <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">Rescue network</span>
            </div>
          </Link>
          <nav className="ml-auto hidden items-center gap-1 lg:flex">
            {links.map(([label, path]) =>
              <NavLink key={path} to={path} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-bold ${isActive ? 'bg-slate-100 text-slate-950' : 'text-slate-600 hover:text-slate-950'}`}>{label}</NavLink>
            )}
          </nav>
          <div className="ml-3 hidden items-center gap-2 sm:flex">
            <Link to="/login" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-slate-800">Login</Link>
            <Link to="/register" className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-bold text-white">Register</Link>
          </div>
          <Link to="/emergency/sos" className="ml-3 hidden rounded-lg bg-red-600 px-4 py-2.5 text-sm font-black text-white sm:block">SOS</Link>
          <button onClick={() => setOpen(v => !v)} className="ml-auto flex h-10 w-10 flex-col items-center justify-center gap-1.5 border border-slate-200 sm:ml-3 lg:hidden" aria-label="Open menu">
            <span className="h-0.5 w-5 bg-slate-900" />
            <span className="h-0.5 w-5 bg-slate-900" />
            <span className="h-0.5 w-5 bg-slate-900" />
          </button>
        </div>
        {open && <nav className="grid grid-cols-2 gap-2 border-t border-slate-100 p-3 lg:hidden">
          {links.map(([label, path]) =>
            <Link key={path} onClick={() => setOpen(false)} to={path} className="rounded-lg bg-slate-100 px-3 py-3 text-sm font-bold text-slate-800">{label}</Link>
          )}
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
