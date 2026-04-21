import { useState, useEffect, useMemo } from "react";
import { 
  Briefcase, Search, Filter, MoreVertical, 
  Target, Zap, CheckCircle, Clock, 
  DollarSign, MessageSquare, UserCheck, 
  ChevronRight, AlertCircle, FileText, ArrowRight,
  TrendingUp, Archive, XCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, query, onSnapshot, doc, updateDoc, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { ProjectRequirement, UserProfile, Deal, DealStatus } from "../../types";
import { safeFormat } from "../../lib/utils";

export default function AdminProjectsPage() {
  const [requirements, setRequirements] = useState<ProjectRequirement[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedProject, setSelectedProject] = useState<ProjectRequirement | null>(null);

  useEffect(() => {
    const unsubReqs = onSnapshot(collection(db, "projectRequirements"), (snapshot) => {
      setRequirements(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as ProjectRequirement)));
    });

    const unsubDeals = onSnapshot(collection(db, "deals"), (snapshot) => {
      setDeals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Deal)));
    });

    const unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as UserProfile)));
      setLoading(false);
    });

    return () => {
      unsubReqs();
      unsubDeals();
      unsubUsers();
    };
  }, []);

  const filteredProjects = useMemo(() => {
    return requirements.filter(r => {
      const matchesSearch = r.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [requirements, searchTerm, statusFilter]);

  const handleUpdateStatus = async (rid: string, status: ProjectRequirement["status"]) => {
    await updateDoc(doc(db, "projectRequirements", rid), { status });
  };

  const getClient = (clientId: string) => users.find(u => u.uid === clientId);

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Strategic Lead Flow</h1>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-2">Pipeline Monitor: {filteredProjects.length} Active Protocols</p>
        </div>
        <div className="flex gap-4">
           <div className="luxury-card !py-2 !px-5 flex items-center gap-3 border-indigo-500/20 bg-indigo-500/5">
              <Zap className="w-4 h-4 text-indigo-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Project Velocity: 84% Efficiency</span>
           </div>
        </div>
      </div>

      {/* Advanced Filter Architecture */}
      <section className="bg-slate-950/40 backdrop-blur-3xl border border-white/5 p-6 rounded-[2rem] flex flex-col xl:flex-row items-center gap-6">
        <div className="relative flex-1 group w-full">
           <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within:text-indigo-400 transition-colors" />
           <input 
              type="text"
              placeholder="Search by project name, ID, or client cluster..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900/40 border border-white/5 rounded-2xl py-4 pl-16 pr-6 text-sm outline-none focus:border-indigo-500/50 transition-all font-medium"
           />
        </div>
        
        <div className="flex items-center gap-3 w-full xl:w-auto overflow-x-auto no-scrollbar">
           {['all', 'new', 'under_review', 'matched', 'active', 'completed'].map(status => (
             <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`flex-shrink-0 px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                   statusFilter === status ? 'bg-white text-black shadow-lg shadow-white/10' : 'text-slate-500 hover:text-white hover:bg-white/5'
                }`}
             >
                {status.replace('_', ' ')}
             </button>
           ))}
        </div>
      </section>

      {/* Projects Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-10">
         <div className="xl:col-span-8 space-y-6">
            {filteredProjects.map((p) => {
               const client = getClient(p.clientId);
               const deal = deals.find(d => d.requirementId === p.id);
               return (
                 <motion.div 
                    key={p.id}
                    layout
                    onClick={() => setSelectedProject(p)}
                    className={`luxury-card group !p-0 overflow-hidden cursor-pointer transition-all duration-500 border-l-4 ${
                       selectedProject?.id === p.id ? 'border-l-indigo-500 scale-[1.01]' : 'border-l-transparent'
                    }`}
                 >
                    <div className="p-8">
                       <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
                          <div>
                             <div className="flex items-center gap-3 mb-2">
                                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${
                                   p.status === 'new' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
                                   p.status === 'active' ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' :
                                   'bg-white/5 border-white/10 text-slate-500'
                                }`}>
                                   {p.status}
                                </span>
                                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Inquiry ID: {(p.id || '').slice(0, 8)}</span>
                             </div>
                             <h3 className="text-2xl font-black text-white uppercase tracking-tight group-hover:text-indigo-400 transition-colors uppercase italic">{p.title}</h3>
                          </div>
                          <div className="text-right">
                             <p className="text-xl font-black text-emerald-400 italic">{p.budgetRange}</p>
                             <p className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Est. Capital Commitment</p>
                          </div>
                       </div>

                       <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
                          <div className="space-y-2">
                             <p className="micro-label opacity-40 uppercase tracking-[0.2em]">Strategy Source</p>
                             <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-slate-900 border border-white/5 overflow-hidden">
                                   <img 
                                      src={client?.photoURL || `https://ui-avatars.com/api/?name=${client?.displayName}&background=0D0D0D&color=fff`} 
                                      className="w-full h-full object-cover"
                                      alt=""
                                   />
                                </div>
                                <div>
                                   <p className="text-xs font-black text-white uppercase tracking-tight">{client?.displayName || 'Strategic Brand'}</p>
                                   <p className="text-[9px] font-bold text-slate-500">{client?.email}</p>
                                </div>
                             </div>
                          </div>

                          <div className="space-y-2">
                             <p className="micro-label opacity-40 uppercase tracking-[0.2em]">Resource Match</p>
                             <div className="flex items-center gap-3">
                                {deal ? (
                                   <>
                                      <div className="w-8 h-8 bg-indigo-500/20 text-indigo-400 rounded-lg flex items-center justify-center border border-indigo-500/20 shadow-[0_0_15px_rgba(79,70,229,0.2)]">
                                         <UserCheck className="w-4 h-4" />
                                      </div>
                                      <div>
                                         <p className="text-xs font-black text-white uppercase tracking-tight">Talent Identified</p>
                                         <p className="text-[9px] font-bold text-slate-500">ID: {(deal.talentId || '').slice(0, 8)}</p>
                                      </div>
                                   </>
                                ) : (
                                   <>
                                      <div className="w-8 h-8 bg-white/5 text-slate-600 rounded-lg flex items-center justify-center border border-white/5">
                                         <Target className="w-4 h-4 text-slate-700" />
                                      </div>
                                      <p className="text-xs font-black text-slate-700 uppercase tracking-widest italic">Awaiting Sync</p>
                                   </>
                                )}
                             </div>
                          </div>

                          <div className="space-y-2">
                             <p className="micro-label opacity-40 uppercase tracking-[0.2em]">Operational Timeline</p>
                             <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-white/5 text-slate-600 rounded-lg flex items-center justify-center border border-white/5">
                                   <Clock className="w-4 h-4" />
                                </div>
                                <div>
                                   <p className="text-xs font-black text-white uppercase tracking-tight">{p.timeline}</p>
                                   <p className="text-[9px] font-bold text-slate-500">{safeFormat(p.createdAt, 'MMM d, yyyy')}</p>
                                </div>
                             </div>
                          </div>
                       </div>

                       <div className="flex items-center gap-4 border-t border-white/5 pt-8">
                          <button 
                             onClick={(e) => { e.stopPropagation(); handleUpdateStatus(p.id, 'active'); }}
                             className="px-6 py-2.5 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white border border-indigo-500/20 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                          >
                             Initialize Workflow
                          </button>
                          <button className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[9px] font-black text-slate-400 uppercase tracking-widest transition-all">
                             Audit Log
                          </button>
                          <div className="ml-auto flex items-center gap-4">
                             {p.internalNotes && <AlertCircle className="w-4 h-4 text-amber-500" />}
                             <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-white transition-all group-hover:translate-x-1" />
                          </div>
                       </div>
                    </div>
                 </motion.div>
               );
            })}
         </div>

         {/* Detailed Audit Right Column */}
         <div className="xl:col-span-4 sticky top-10 h-fit">
            <AnimatePresence mode="wait">
               {selectedProject ? (
                 <motion.div 
                    key="selected"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="luxury-card border-indigo-500/10"
                 >
                    <div className="flex items-center justify-between mb-8">
                       <h3 className="text-lg font-black text-white uppercase tracking-tight">Requirement Brief</h3>
                       <button onClick={() => setSelectedProject(null)} className="text-slate-600 hover:text-white">
                          <XCircle className="w-5 h-5" />
                       </button>
                    </div>

                    <div className="space-y-8">
                       <div>
                          <p className="micro-label opacity-40 uppercase tracking-[0.2em] mb-4">Internal Strategy Notes</p>
                          <textarea 
                             placeholder="Admin-only operational notes..."
                             value={selectedProject.internalNotes || ""}
                             onChange={(e) => {
                                const newNotes = e.target.value;
                                setSelectedProject(prev => prev ? {...prev, internalNotes: newNotes} : null);
                             }}
                             className="w-full bg-slate-900/50 border border-white/5 rounded-xl p-4 text-xs font-medium text-slate-300 min-h-[120px] outline-none focus:border-indigo-500/50"
                          />
                          <button 
                             onClick={() => handleUpdateStatus(selectedProject.id, selectedProject.status)}
                             className="w-full mt-4 py-3 bg-white/5 hover:bg-white text-slate-400 hover:text-black rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                          >
                             Commit Protocol Notes
                          </button>
                       </div>

                       <div className="space-y-4">
                          <p className="micro-label opacity-40 uppercase tracking-[0.2em]">Lifecycle Transitions</p>
                          <div className="grid grid-cols-2 gap-3">
                             {['new', 'under_review', 'matched', 'active', 'completed', 'cancelled'].map(status => (
                                <button
                                   key={status}
                                   onClick={() => handleUpdateStatus(selectedProject.id, status as any)}
                                   className={`py-2.5 rounded-lg text-[8px] font-black uppercase tracking-widest border transition-all ${
                                      selectedProject.status === status ? 'bg-indigo-500 border-indigo-400 text-white' : 'bg-white/5 border-white/5 text-slate-600 hover:text-white'
                                   }`}
                                >
                                   {status.replace('_', ' ')}
                                </button>
                             ))}
                          </div>
                       </div>

                       <div className="bg-slate-900/50 border border-white/5 rounded-xl p-6">
                          <p className="micro-label opacity-40 uppercase tracking-[0.2em] mb-6">Financial Analytics</p>
                          <div className="space-y-4">
                             <div className="flex justify-between items-center">
                                <span className="text-[10px] font-black text-slate-500 uppercase">Gross Budget</span>
                                <span className="text-xs font-black text-white italic">{selectedProject.budgetRange}</span>
                             </div>
                             <div className="flex justify-between items-center">
                                <span className="text-[10px] font-black text-slate-500 uppercase">Intake Ratio</span>
                                <span className="text-xs font-black text-indigo-400">20.0%</span>
                             </div>
                             <div className="h-px bg-white/5 my-2" />
                             <div className="flex justify-between items-center">
                                <span className="text-[10px] font-black text-slate-500 uppercase">Est. Commission</span>
                                <span className="text-sm font-black text-emerald-500 italic">$VARYING</span>
                             </div>
                          </div>
                       </div>
                    </div>
                 </motion.div>
               ) : (
                 <motion.div 
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-12 text-center bg-slate-900/30 border border-dashed border-white/5 rounded-[2.5rem]"
                 >
                    <Archive className="w-12 h-12 text-slate-800 mx-auto mb-6" />
                    <p className="text-xs font-black text-slate-700 uppercase tracking-widest leading-loose">
                       Select a strategic lead vector <br /> to initiate intelligence audit.
                    </p>
                 </motion.div>
               )}
            </AnimatePresence>
         </div>
      </section>
    </div>
  );
}
