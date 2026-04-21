import { useState } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import { 
  BarChart3, Users, Briefcase, MessageSquare, 
  CheckCircle, Bell, Settings, LogOut, 
  Menu, X, Sparkles, UserCheck, ShieldAlert,
  Inbox, LayoutDashboard, Terminal, Crown
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { auth } from "../../lib/firebase";

const menuItems = [
  { path: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { path: "/admin/users", label: "Users", icon: Users },
  { path: "/admin/talents", label: "Talents", icon: Sparkles },
  { path: "/admin/clients", label: "Clients", icon: UserCheck },
  { path: "/admin/projects", label: "Projects", icon: Briefcase },
  { path: "/admin/inquiries", label: "Hiring", icon: UserCheck },
  { path: "/admin/applications", label: "Applications", icon: Crown },
  { path: "/admin/leads", label: "Inquiries", icon: Inbox },
  { path: "/admin/messages", label: "Messages", icon: MessageSquare },
  { path: "/admin/approvals", label: "Approvals", icon: CheckCircle },
  { path: "/admin/notifications", label: "Notifications", icon: Bell },
  { path: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { path: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="min-h-screen bg-[#050505] text-slate-200 flex overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            className="fixed lg:static z-50 w-[280px] h-screen bg-slate-950 border-r border-white/5 flex flex-col"
          >
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <Link to="/" className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white text-black rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                  <Terminal className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                   <span className="text-sm font-black tracking-tight uppercase">Control Center</span>
                   <span className="text-[8px] font-black text-white/30 tracking-[0.2em] uppercase">Super Admin</span>
                </div>
              </Link>
              <button onClick={toggleSidebar} className="lg:hidden text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1 custom-scrollbar">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group ${
                      isActive 
                        ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-[0_0_20px_rgba(79,70,229,0.1)]' 
                        : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    <item.icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                    <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                    {isActive && (
                      <motion.div 
                        layoutId="active-pill"
                        className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto p-4 border-t border-white/5">
                <button 
                  onClick={() => auth.signOut()}
                  className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-rose-500/60 hover:text-rose-500 hover:bg-rose-500/5 transition-all group"
                >
                  <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                  <span className="text-xs font-black uppercase tracking-widest">Terminate Session</span>
                </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Top Navbar */}
        <header className="h-20 bg-slate-950/50 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-8 z-30">
          <div className="flex items-center gap-4">
            {!isSidebarOpen && (
              <button 
                onClick={toggleSidebar}
                className="p-2 hover:bg-white/5 rounded-lg text-slate-400 transition-colors"
              >
                <Menu className="w-6 h-6" />
              </button>
            )}
            <div className="flex flex-col">
              <h1 className="text-xs font-black uppercase tracking-[0.2em] text-white/40">System Access</h1>
              <p className="text-sm font-bold text-white uppercase tracking-tight">Operation: Platform Management</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
             <div className="hidden md:flex flex-col items-end">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                   System Online
                </span>
                <span className="text-[9px] font-black uppercase tracking-widest text-white/20">v2.4.0 Production Build</span>
             </div>
             
             <div className="h-10 w-px bg-white/5" />
             
             <div className="flex items-center gap-4">
                <div className="flex flex-col items-end">
                   <span className="text-xs font-black uppercase text-white">Shravion One</span>
                   <span className="text-[9px] font-black uppercase text-indigo-400 tracking-widest">Network Architect</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                   <Terminal className="w-5 h-5 text-indigo-400" />
                </div>
             </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-8 custom-scrollbar relative">
          <div className="max-w-[1600px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
