import { useState, useEffect } from "react";
import { 
  Users, Sparkles, Briefcase, MessageSquare, 
  TrendingUp, ArrowUpRight, Clock, ShieldCheck,
  Zap, Crown, AlertCircle, Inbox, UserCheck, 
  BarChart3, Activity
} from "lucide-react";
import { motion } from "motion/react";
import { 
  collection, query, where, onSnapshot, 
  orderBy, limit, getDocs, Timestamp 
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import { UserProfile, ProjectRequirement, Deal, ChatMessage } from "../../types";
import { safeFormat } from "../../lib/utils";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar 
} from "recharts";

const statsConfig = [
  { label: "Total Network", key: "totalUsers", icon: Users, color: "text-indigo-400", bg: "bg-indigo-500/10" },
  { label: "Creators", key: "creators", icon: Sparkles, color: "text-purple-400", bg: "bg-purple-500/10" },
  { label: "Developers", key: "developers", icon: Zap, color: "text-amber-400", bg: "bg-amber-500/10" },
  { label: "Clients", key: "clients", icon: UserCheck, color: "text-emerald-400", bg: "bg-emerald-500/10" },
];

export default function AdminDashboardHome() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    creators: 0,
    developers: 0,
    clients: 0,
    newToday: 0,
    activeNow: 0,
    projectRequests: 0,
    ongoingProjects: 0,
    completedProjects: 0,
    hiringInquiries: 0,
    pendingApprovals: 0,
    totalMessages: 0,
    revenue: 124500, // Placeholder
    commission: 24900, // Placeholder
  });

  const [recentUsers, setRecentUsers] = useState<UserProfile[]>([]);
  const [recentRequests, setRecentRequests] = useState<ProjectRequirement[]>([]);
  const [pendingUsers, setPendingUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Real-time user stats
    const unsubscribeUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      const users = snapshot.docs.map(doc => doc.data() as UserProfile);
      setStats(prev => ({
        ...prev,
        totalUsers: users.length,
        creators: users.filter(u => u.role === 'creator').length,
        developers: users.filter(u => u.role === 'developer').length,
        clients: users.filter(u => u.role === 'brand').length,
        pendingApprovals: users.filter(u => u.verificationStatus === 'pending').length,
        activeNow: users.filter(u => u.isOnline).length,
      }));
      setRecentUsers(users.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5));
      setPendingUsers(users.filter(u => u.verificationStatus === 'pending').slice(0, 5));
    }, (error) => console.error("Admin Users Stats Error:", error));

    // Real-time project requests
    const unsubscribeRequests = onSnapshot(collection(db, "projectRequirements"), (snapshot) => {
      const requests = snapshot.docs.map(doc => doc.data() as ProjectRequirement);
      setStats(prev => ({
        ...prev,
        projectRequests: requests.length,
        ongoingProjects: requests.filter(r => r.status === 'active').length,
        completedProjects: requests.filter(r => r.status === 'completed').length,
      }));
      setRecentRequests(requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5));
    }, (error) => console.error("Admin Requests Stats Error:", error));

    // Real-time hiring inquiries
    const unsubscribeHiringInquiries = onSnapshot(collection(db, "hiringInquiries"), (snapshot) => {
      setStats(prev => ({
        ...prev,
        hiringInquiries: snapshot.docs.length,
      }));
    }, (error) => console.error("Admin Inquiries Stats Error:", error));

    setLoading(false);
    return () => {
      unsubscribeUsers();
      unsubscribeRequests();
      unsubscribeHiringInquiries();
    };
  }, []);

  if (loading) return null;

  return (
    <div className="space-y-10 pb-20">
      {/* Welcome Header */}
      <section>
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
               <ShieldCheck className="w-5 h-5 text-indigo-500" />
               <h2 className="text-sm font-black uppercase tracking-[0.3em] text-white/40">Command Center</h2>
            </div>
            <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Strategic Overview</h1>
          </div>
          <div className="flex gap-4">
             <div className="luxury-card !p-4 flex items-center gap-4 bg-emerald-500/5 border-emerald-500/20">
                <TrendingUp className="w-6 h-6 text-emerald-500" />
                <div>
                   <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500/60">Revenue Protocol</p>
                   <p className="text-xl font-black text-white">${stats.revenue.toLocaleString()}</p>
                </div>
             </div>
             <div className="luxury-card !p-4 flex items-center gap-4 bg-indigo-500/5 border-indigo-500/20">
                <BarChart3 className="w-6 h-6 text-indigo-500" />
                <div>
                   <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500/60">Commission Intake</p>
                   <p className="text-xl font-black text-white">${stats.commission.toLocaleString()}</p>
                </div>
             </div>
          </div>
        </motion.div>
      </section>

      {/* Main Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsConfig.map((stat, i) => (
          <motion.div
            key={stat.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="luxury-card group hover:border-white/10 transition-all duration-500"
          >
            <div className={`p-3 rounded-xl ${stat.bg} w-fit mb-6 group-hover:scale-110 transition-transform`}>
               <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div className="flex justify-between items-end">
               <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">{stat.label}</p>
                  <p className="text-4xl font-black text-white tracking-tighter">{(stats as any)[stat.key]}</p>
               </div>
               <div className="text-right">
                  <div className="flex items-center gap-1 text-emerald-500 font-bold text-xs mb-1">
                     <ArrowUpRight className="w-3 h-3" />
                     <span>12%</span>
                  </div>
                  <p className="text-[8px] font-black uppercase text-slate-600">vs last period</p>
               </div>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Secondary Stats */}
      <section className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
         {[
           { label: "Signups Today", val: stats.newToday, color: "text-white" },
           { label: "Active Now", val: stats.activeNow, color: "text-emerald-400" },
           { label: "Pending Approvals", val: stats.pendingApprovals, color: "text-amber-400" },
           { label: "Hiring Requests", val: stats.hiringInquiries, color: "text-emerald-400" },
           { label: "Open Requests", val: stats.projectRequests, color: "text-indigo-400" },
           { label: "Messages (Total)", val: stats.totalMessages, color: "text-purple-400" },
         ].map((stat, i) => (
           <div key={i} className="bg-slate-950 border border-white/5 rounded-2xl p-6">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">{stat.label}</p>
              <p className={`text-2xl font-black ${stat.color}`}>{stat.val}</p>
           </div>
         ))}
      </section>

      {/* Charts Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         <div className="luxury-card !p-8">
            <div className="flex items-center justify-between mb-10">
               <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">System Growth</h3>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Network expansion protocol</p>
               </div>
               <div className="flex gap-2">
                  <button className="px-4 py-2 bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase rounded-lg">7 Days</button>
                  <button className="px-4 py-2 hover:bg-white/5 text-slate-500 text-[10px] font-black uppercase rounded-lg">30 Days</button>
               </div>
            </div>
            <div className="h-[300px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mockChartData}>
                     <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                           <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                        </linearGradient>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                     <XAxis dataKey="name" stroke="#ffffff10" fontSize={10} tickLine={false} axisLine={false} />
                     <YAxis stroke="#ffffff10" fontSize={10} tickLine={false} axisLine={false} />
                     <Tooltip 
                        contentStyle={{ backgroundColor: '#020617', border: '1px solid #ffffff10', borderRadius: '12px' }}
                        itemStyle={{ color: '#fff', fontSize: '12px' }}
                     />
                     <Area type="monotone" dataKey="users" stroke="#6366f1" fillOpacity={1} fill="url(#colorValue)" strokeWidth={3} />
                  </AreaChart>
               </ResponsiveContainer>
            </div>
         </div>

         <div className="luxury-card !p-8">
            <div className="flex items-center justify-between mb-10">
               <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">Project Volume</h3>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Request and delivery metrics</p>
               </div>
               <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div className="h-[300px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockChartData}>
                     <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                     <XAxis dataKey="name" stroke="#ffffff10" fontSize={10} tickLine={false} axisLine={false} />
                     <YAxis stroke="#ffffff10" fontSize={10} tickLine={false} axisLine={false} />
                     <Tooltip 
                        contentStyle={{ backgroundColor: '#020617', border: '1px solid #ffffff10', borderRadius: '12px' }}
                        cursor={{ fill: '#ffffff05' }}
                     />
                     <Bar dataKey="projects" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                     <Bar dataKey="completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>
      </section>

      {/* Tables Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Recent Users */}
         <div className="lg:col-span-2 luxury-card !p-0 overflow-hidden">
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
               <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">Recent Intelligence</h3>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Latest system deployments</p>
               </div>
               <button className="text-indigo-400 text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors">View All Archive</button>
            </div>
            <div className="overflow-x-auto">
               <table className="w-full text-left">
                  <thead>
                     <tr className="bg-slate-950 text-[10px] font-black uppercase tracking-widest text-slate-500">
                        <th className="px-8 py-4">Sovereign Identity</th>
                        <th className="px-8 py-4">Designation</th>
                        <th className="px-8 py-4">Status</th>
                        <th className="px-8 py-4">Deployment Time</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                     {recentUsers.map((u) => (
                        <tr key={u.uid} className="group hover:bg-white/[0.02] transition-colors">
                           <td className="px-8 py-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-10 h-10 rounded-lg bg-slate-900 border border-white/5 overflow-hidden">
                                    <img 
                                       src={u.photoURL || `https://ui-avatars.com/api/?name=${u.displayName || 'User'}&background=0D0D0D&color=fff`} 
                                       className="w-full h-full object-cover"
                                       alt=""
                                       referrerPolicy="no-referrer"
                                    />
                                 </div>
                                 <div className="flex flex-col">
                                    <span className="text-sm font-black text-white uppercase tracking-tight">{u.displayName}</span>
                                    <span className="text-[10px] font-medium text-slate-500">{u.email}</span>
                                 </div>
                              </div>
                           </td>
                           <td className="px-8 py-4">
                              <span className="text-[10px] font-black uppercase tracking-widest py-1 px-3 rounded-full bg-white/5 border border-white/10 text-white/60">
                                 {u.role}
                              </span>
                           </td>
                           <td className="px-8 py-4">
                              <div className="flex items-center gap-2">
                                 <div className={`w-1.5 h-1.5 rounded-full ${u.isOnline ? 'bg-emerald-500' : 'bg-slate-600'}`} />
                                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                    {u.isOnline ? 'Active' : 'Dormant'}
                                 </span>
                              </div>
                           </td>
                           <td className="px-8 py-4">
                              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                 {safeFormat(u.createdAt, "MMM d, HH:mm")}
                              </span>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>

         {/* Pending Approvals Widget */}
         <div className="luxury-card !p-0 overflow-hidden h-fit">
            <div className="p-8 border-b border-white/5 bg-slate-950/50">
               <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">Moderation Queue</h3>
                  <div className="px-2 py-1 bg-amber-500 text-black text-[10px] font-black rounded uppercase tracking-widest">
                     {pendingUsers.length} Action Required
                  </div>
               </div>
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Verification vetting required</p>
            </div>
            <div className="divide-y divide-white/5 p-4 space-y-2">
               {pendingUsers.map((u) => (
                  <div key={u.uid} className="p-4 bg-white/[0.02] border border-white/5 rounded-xl group hover:border-amber-500/30 transition-all flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-900 border border-white/5 overflow-hidden">
                           <img 
                              src={u.photoURL || `https://ui-avatars.com/api/?name=${u.displayName}&background=0D0D0D&color=fff`} 
                              className="w-full h-full object-cover"
                              alt=""
                              referrerPolicy="no-referrer"
                           />
                        </div>
                        <div>
                           <p className="text-xs font-black text-white uppercase tracking-tight">{u.displayName}</p>
                           <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">{u.role}</p>
                        </div>
                     </div>
                     <button className="p-2 bg-white/5 group-hover:bg-amber-500 group-hover:text-black rounded-lg transition-all text-slate-400">
                        <Activity className="w-4 h-4" />
                     </button>
                  </div>
               ))}
               {pendingUsers.length === 0 && (
                  <div className="py-12 text-center">
                     <Inbox className="w-12 h-12 text-slate-800 mx-auto mb-4" />
                     <p className="text-xs font-black text-slate-600 uppercase tracking-widest">Archive is clean</p>
                  </div>
               )}
            </div>
            <div className="p-4">
               <button className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-[10px] font-black text-slate-400 hover:text-white uppercase tracking-widest transition-all">
                  Open Vetting Module
               </button>
            </div>
         </div>
      </section>

      {/* Activity Monitor */}
      <section className="luxury-card !p-8">
         <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
               <div className="p-2 bg-indigo-500/10 rounded-lg">
                  <Activity className="w-5 h-5 text-indigo-500" />
               </div>
               <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">Active Transmissions</h3>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Real-time system activity</p>
               </div>
            </div>
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
               <span className="text-[10px] font-black text-emerald-500/80 uppercase tracking-widest">Feed Live</span>
            </div>
         </div>
         <div className="space-y-6">
            {mockActivity.map((log, i) => (
               <div key={i} className="flex gap-6 group">
                  <div className="flex flex-col items-center">
                     <div className="w-2 h-2 rounded-full bg-white/10 group-first:bg-indigo-500" />
                     <div className="w-[1px] h-full bg-white/5" />
                  </div>
                  <div className="flex-1 pb-6 border-b border-white/[0.02]">
                     <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-black text-white uppercase tracking-tight">{log.event}</p>
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{log.time}</span>
                     </div>
                     <p className="text-xs text-slate-500 font-medium">{log.description}</p>
                  </div>
               </div>
            ))}
         </div>
      </section>
    </div>
  );
}

const mockChartData = [
  { name: 'Mon', users: 45, projects: 12, completed: 8 },
  { name: 'Tue', users: 52, projects: 15, completed: 10 },
  { name: 'Wed', users: 48, projects: 10, completed: 5 },
  { name: 'Thu', users: 61, projects: 18, completed: 12 },
  { name: 'Fri', users: 55, projects: 22, completed: 15 },
  { name: 'Sat', users: 67, projects: 25, completed: 18 },
  { name: 'Sun', users: 70, projects: 20, completed: 16 },
];

const mockActivity = [
  { event: "New Talent Deployment", time: "12:45 PM", description: "Marcus Chen joined the network as Senior AI Engineer." },
  { event: "Project Request Inbound", time: "11:30 AM", description: "VANTAGE Brand submitted a request for Premium VFX Editing." },
  { event: "Deal Finalized", time: "10:15 AM", description: "Project 'Nexus Launch' marked as completed. Intake generated: $2,400." },
  { event: "Broadcast transmission", time: "09:00 AM", description: "System broadcast sent to all verified Creators regarding new pricing protocols." },
];
