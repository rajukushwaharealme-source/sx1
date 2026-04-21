import { useState, useEffect, useMemo } from "react";
import { 
  BarChart3, TrendingUp, PieChart as PieChartIcon, 
  Target, Zap, Briefcase, Users, DollarSign,
  ArrowUpRight, ArrowDownRight, Activity, Calendar
} from "lucide-react";
import { motion } from "motion/react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar,
  PieChart, Pie, Cell, LineChart, Line
} from "recharts";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { UserProfile, ProjectRequirement, Deal } from "../../types";

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e'];

export default function AdminAnalyticsPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [requirements, setRequirements] = useState<ProjectRequirement[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);

  useEffect(() => {
    onSnapshot(collection(db, "users"), (s) => setUsers(s.docs.map(d => d.data() as UserProfile)));
    onSnapshot(collection(db, "projectRequirements"), (s) => setRequirements(s.docs.map(d => d.data() as ProjectRequirement)));
    onSnapshot(collection(db, "deals"), (s) => setDeals(s.docs.map(d => d.data() as Deal)));
  }, []);

  const categoryDistribution = useMemo(() => {
    const cats: Record<string, number> = {};
    users.forEach(u => {
      if (u.category) cats[u.category] = (cats[u.category] || 0) + 1;
    });
    return Object.entries(cats).map(([name, value]) => ({ name, value }));
  }, [users]);

  const timelineData = [
    { name: 'Jan', revenue: 4500, users: 120, deals: 15 },
    { name: 'Feb', revenue: 5200, users: 180, deals: 22 },
    { name: 'Mar', revenue: 6100, users: 240, deals: 35 },
    { name: 'Apr', revenue: 8900, users: 290, deals: 48 },
    { name: 'May', revenue: 10500, users: 380, deals: 65 },
    { name: 'Jun', revenue: 14200, users: 450, deals: 82 },
  ];

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Analytical Intelligence</h1>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-2">Global System Metrics & Strategic Telemetry</p>
        </div>
        <div className="flex gap-4">
           <button className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-all flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Custom Range
           </button>
        </div>
      </div>

      {/* Analytics Clusters */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Net Asset Value", val: "$124.5k", change: "+14.2%", up: true, icon: DollarSign, color: "text-emerald-400" },
          { label: "Network Growth", val: "+842", change: "+5.1%", up: true, icon: Users, color: "text-indigo-400" },
          { label: "Conversion Ratio", val: "68.2%", change: "-2.4%", up: false, icon: Zap, color: "text-amber-400" },
          { label: "Project Velocity", val: "14.2/day", change: "+12.8%", up: true, icon: Activity, color: "text-purple-400" },
        ].map((s, i) => (
          <div key={i} className="luxury-card group">
             <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-white/5 rounded-xl border border-white/5 group-hover:border-white/20 transition-all">
                   <s.icon className={`w-5 h-5 ${s.color}`} />
                </div>
                <div className={`flex items-center gap-1 text-[10px] font-black ${s.up ? 'text-emerald-500' : 'text-rose-500'}`}>
                   {s.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                   {s.change}
                </div>
             </div>
             <p className="text-3xl font-black text-white italic tracking-tighter">{s.val}</p>
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">{s.label}</p>
          </div>
        ))}
      </section>

      <div className="grid lg:grid-cols-12 gap-8">
         {/* Main Growth Curve */}
         <div className="lg:col-span-8 luxury-card !p-8">
            <div className="flex items-center justify-between mb-12">
               <h3 className="text-xl font-black text-white uppercase tracking-tight">Financial Velocity</h3>
               <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-indigo-500" />
                     <span className="text-[10px] font-black text-slate-500 uppercase">Intake</span>
                  </div>
                  <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-white/20" />
                     <span className="text-[10px] font-black text-slate-500 uppercase">Growth</span>
                  </div>
               </div>
            </div>
            <div className="h-[400px]">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData}>
                     <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                           <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff03" />
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 10, fontWeight: 900}} dy={10} />
                     <YAxis axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 10, fontWeight: 900}} dx={-10} />
                     <Tooltip 
                        contentStyle={{backgroundColor: '#020617', border: '1px solid #ffffff10', borderRadius: '16px'}} 
                        itemStyle={{fontSize: '12px', fontWeight: 900, textTransform: 'uppercase'}}
                     />
                     <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorRevenue)" />
                     <Area type="monotone" dataKey="users" stroke="#ffffff10" strokeWidth={2} fill="transparent" />
                  </AreaChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* Sector Distribution */}
         <div className="lg:col-span-4 luxury-card !p-8">
            <h3 className="text-xl font-black text-white uppercase tracking-tight mb-12">Network Sector Alpha</h3>
            <div className="h-[300px]">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                     <Pie
                        data={categoryDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={100}
                        paddingAngle={10}
                        dataKey="value"
                     >
                        {categoryDistribution.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(255,255,255,0.05)" strokeWidth={4} />
                        ))}
                     </Pie>
                     <Tooltip 
                        contentStyle={{backgroundColor: '#020617', border: '1px solid #ffffff10', borderRadius: '16px'}}
                     />
                  </PieChart>
               </ResponsiveContainer>
            </div>
            <div className="space-y-4 mt-8">
               {categoryDistribution.slice(0, 4).map((cat, i) => (
                  <div key={cat.name} className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{cat.name}</span>
                     </div>
                     <span className="text-xs font-black text-white">{cat.value}</span>
                  </div>
               ))}
            </div>
         </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
         <div className="luxury-card !p-8">
            <h3 className="text-lg font-black text-white uppercase tracking-tight mb-10">Project Pipeline Efficiency</h3>
            <div className="h-[300px]">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timelineData}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff03" />
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 10, fontWeight: 900}} />
                     <YAxis axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 10, fontWeight: 900}} />
                     <Tooltip 
                        contentStyle={{backgroundColor: '#020617', border: '1px solid #ffffff10', borderRadius: '16px'}}
                     />
                     <Bar dataKey="deals" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>

         <div className="luxury-card !p-8">
            <h3 className="text-lg font-black text-white uppercase tracking-tight mb-10">System Load Metrics</h3>
            <div className="h-[300px]">
               <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timelineData}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff03" />
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 10, fontWeight: 900}} />
                     <YAxis axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 10, fontWeight: 900}} />
                     <Tooltip 
                        contentStyle={{backgroundColor: '#020617', border: '1px solid #ffffff10', borderRadius: '16px'}}
                     />
                     <Line type="monotone" dataKey="users" stroke="#8b5cf6" strokeWidth={3} dot={{fill: '#8b5cf6', strokeWidth: 2, r: 4}} />
                  </LineChart>
               </ResponsiveContainer>
            </div>
         </div>
      </div>
    </div>
  );
}
