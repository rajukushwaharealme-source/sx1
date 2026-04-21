import { useState, useEffect, useMemo } from "react";
import { 
  Briefcase, UserCheck, Search, Filter, 
  ExternalLink, MessageSquare, DollarSign, 
  Calendar, Inbox, AlertCircle, FileText,
  UserPlus, UserMinus, ShieldCheck, Mail
} from "lucide-react";
import { motion } from "motion/react";
import { collection, query, where, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { UserProfile, ProjectRequirement } from "../../types";

export default function AdminClientsPage() {
  const [clients, setClients] = useState<UserProfile[]>([]);
  const [requirements, setRequirements] = useState<ProjectRequirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    // Fetch brands/clients
    const qClients = query(collection(db, "users"), where("role", "==", "brand"));
    const unsubClients = onSnapshot(qClients, (snapshot) => {
      setClients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as UserProfile)));
    });

    // Fetch requirements for these clients
    const qReqs = onSnapshot(collection(db, "projectRequirements"), (snapshot) => {
      setRequirements(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as ProjectRequirement)));
      setLoading(false);
    });

    return () => {
      unsubClients();
      qReqs();
    };
  }, []);

  const clientStats = useMemo(() => {
    return clients.map(client => {
      const clientReqs = requirements.filter(r => r.clientId === client.uid);
      return {
        ...client,
        totalReqs: clientReqs.length,
        activeReqs: clientReqs.filter(r => r.status === 'active').length,
        completedReqs: clientReqs.filter(r => r.status === 'completed').length,
      };
    });
  }, [clients, requirements]);

  const filteredClients = useMemo(() => {
    return clientStats.filter(c => 
      (c.displayName || c.fullName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.email || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [clientStats, searchTerm]);

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Client Portfolio</h1>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-2">Intelligence Archive: {filteredClients.length} Organizations</p>
        </div>
        <div className="flex gap-4">
           <div className="luxury-card !py-2 !px-5 flex items-center gap-3 border-emerald-500/20 bg-emerald-500/5">
              <UserCheck className="w-4 h-4 text-emerald-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Total Project Intake: {requirements.length}</span>
           </div>
        </div>
      </div>

      {/* Global Client Tracker */}
      <section className="bg-slate-950/50 backdrop-blur-xl border border-white/5 p-6 rounded-[2.5rem]">
        <div className="relative group w-full mb-10">
           <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within:text-emerald-400 transition-colors" />
           <input 
              type="text"
              placeholder="Locate organization or strategic partner..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900/40 border border-white/5 rounded-2xl py-5 pl-16 pr-6 text-base outline-none focus:border-emerald-500/50 transition-all font-medium"
           />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {filteredClients.map((client) => (
             <motion.div 
               key={client.uid}
               layout
               className="glassmatic-card group hover:border-emerald-500/30 transition-all duration-500"
             >
                <div className="flex items-center gap-4 mb-8">
                   <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-white/5 overflow-hidden group-hover:border-white transition-all">
                      <img 
                        src={client.photoURL || `https://ui-avatars.com/api/?name=${client.displayName || client.fullName}&background=0D0D0D&color=fff`} 
                        className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" 
                        alt=""
                        referrerPolicy="no-referrer"
                      />
                   </div>
                   <div>
                      <h3 className="text-lg font-black text-white uppercase tracking-tight leading-none mb-1">{client.displayName || client.fullName}</h3>
                      <div className="flex items-center gap-2">
                         <div className={`w-1.5 h-1.5 rounded-full ${client.isOnline ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-slate-600'}`} />
                         <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{client.isOnline ? 'Network Linked' : 'Offline'}</span>
                      </div>
                   </div>
                   <button className="ml-auto p-2 bg-white/5 hover:bg-white text-slate-400 hover:text-black rounded-lg transition-all">
                      <Mail className="w-4 h-4" />
                   </button>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-8">
                   <div className="bg-white/5 rounded-xl p-3 border border-white/5 text-center">
                      <p className="text-sm font-black text-white">{client.totalReqs}</p>
                      <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mt-1">Requests</p>
                   </div>
                   <div className="bg-emerald-500/5 rounded-xl p-3 border border-emerald-500/10 text-center">
                      <p className="text-sm font-black text-emerald-400">{client.activeReqs}</p>
                      <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mt-1">Live</p>
                   </div>
                   <div className="bg-white/5 rounded-xl p-3 border border-white/5 text-center">
                      <p className="text-sm font-black text-white">{client.completedReqs}</p>
                      <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mt-1">Done</p>
                   </div>
                </div>

                <div className="space-y-4 mb-8 h-24 overflow-y-auto no-scrollbar border-y border-white/5 py-4">
                   {requirements.filter(r => r.clientId === client.uid).slice(0, 3).map(r => (
                     <div key={r.id} className="flex items-center justify-between group/item">
                        <div className="flex items-center gap-2">
                           <div className={`w-1 h-1 rounded-full ${r.status === 'active' ? 'bg-indigo-500' : 'bg-slate-600'}`} />
                           <span className="text-[10px] font-black text-slate-500 group-hover/item:text-white transition-colors truncate max-w-[120px]">{r.title}</span>
                        </div>
                        <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest">{r.status}</span>
                     </div>
                   ))}
                   {requirements.filter(r => r.clientId === client.uid).length === 0 && (
                      <p className="text-[10px] font-black text-slate-800 uppercase tracking-widest text-center py-4">No active protocols</p>
                   )}
                </div>

                <div className="flex gap-4">
                   <button className="flex-1 py-3 bg-white hover:bg-indigo-500 text-slate-950 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                      Intelligence Brief
                   </button>
                   <button className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-slate-400">
                      <ExternalLink className="w-4 h-4" />
                   </button>
                </div>
             </motion.div>
           ))}
        </div>
      </section>

      {/* Global Lead Feed */}
      <section className="luxury-card !p-8">
         <div className="flex items-center justify-between mb-10">
            <div>
               <h3 className="text-xl font-black text-white uppercase tracking-tight">Active Inbound Stream</h3>
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Real-time requirement processing</p>
            </div>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-white/5 border border-white/5 rounded-full text-[9px] font-black text-emerald-400 uppercase tracking-widest border-emerald-500/20">Operational</span>
            </div>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead>
                  <tr className="border-b border-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-slate-600">
                     <th className="py-4">Requirement Title</th>
                     <th className="py-4">Organization</th>
                     <th className="py-4">Fiscal Budget</th>
                     <th className="py-4">Vector Status</th>
                     <th className="py-4 text-right">Action</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-white/[0.03]">
                  {requirements.slice(0, 8).map((r) => {
                    const client = clients.find(c => c.uid === r.clientId);
                    return (
                      <tr key={r.id} className="group hover:bg-white/[0.01] transition-colors">
                        <td className="py-5 pr-4">
                           <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                                 <FileText className="w-4 h-4 text-indigo-400" />
                              </div>
                              <span className="text-xs font-black text-white uppercase tracking-tight">{r.title}</span>
                           </div>
                        </td>
                        <td className="py-5 pr-4">
                           <span className="text-[10px] font-bold text-slate-400">{client?.displayName || client?.fullName || 'Anon Agency'}</span>
                        </td>
                        <td className="py-5 pr-4">
                           <span className="text-[10px] font-black text-emerald-400 italic">{r.budgetRange}</span>
                        </td>
                        <td className="py-5 pr-4">
                           <div className="flex items-center gap-2">
                              <div className={`w-1 h-1 rounded-full ${r.status === 'active' ? 'bg-indigo-500 shadow-[0_0_10px_rgba(79,70,229,0.5)]' : 'bg-slate-600'}`} />
                              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{r.status}</span>
                           </div>
                        </td>
                        <td className="py-5 text-right">
                           <button className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all">
                              <ArrowRight className="w-4 h-4" />
                           </button>
                        </td>
                      </tr>
                    );
                  })}
               </tbody>
            </table>
         </div>
      </section>
    </div>
  );
}

const ArrowRight = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
  </svg>
);
