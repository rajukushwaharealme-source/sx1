import { useState, useEffect } from "react";
import { 
  Inbox, Search, Filter, MoreVertical, 
  Target, Zap, CheckCircle, Clock, 
  DollarSign, MessageSquare, UserCheck, 
  ChevronRight, AlertCircle, FileText, ArrowRight,
  TrendingUp, Archive, XCircle, Trash2,
  Mail, Phone, Building, ExternalLink,
  ShieldCheck, Send, Crown, User, Briefcase,
  MapPin, Globe, Instagram, Youtube, Linkedin, Github,
  Award, Star, Activity, ShieldAlert, Rocket
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  collection, query, onSnapshot, doc, 
  updateDoc, serverTimestamp, deleteDoc,
  orderBy
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import { CreatorApplication, CreatorApplicationStatus } from "../../types";
import { safeFormat } from "../../lib/utils";
import { useAuth } from "../../contexts/AuthContext";

const STATUS_CONFIG: Record<CreatorApplicationStatus, { label: string; bg: string; text: string; icon: any }> = {
  pending: { label: "Pending Approval", bg: "bg-indigo-500/10", text: "text-indigo-400", icon: Clock },
  under_review: { label: "Under Review", bg: "bg-amber-500/10", text: "text-amber-400", icon: Search },
  approved: { label: "Approved", bg: "bg-emerald-500/10", text: "text-emerald-400", icon: CheckCircle },
  rejected: { label: "Rejected", bg: "bg-red-500/10", text: "text-red-400", icon: XCircle },
  contacted: { label: "Contacted", bg: "bg-purple-500/10", text: "text-purple-400", icon: Mail },
};

export default function AdminApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<CreatorApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<CreatorApplicationStatus | "all">("all");
  const [selectedApp, setSelectedApp] = useState<CreatorApplication | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "creatorApplications"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setApplications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CreatorApplication)));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const filteredApps = applications.filter(a => {
    const matchesSearch = 
      a.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleUpdateStatus = async (id: string, status: CreatorApplicationStatus) => {
    setUpdating(true);
    try {
      await updateDoc(doc(db, "creatorApplications", id), {
        status,
        updatedAt: serverTimestamp()
      });
      if (selectedApp?.id === id) {
        setSelectedApp(prev => prev ? { ...prev, status } : null);
      }
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setUpdating(false);
    }
  };

  const handleSaveNote = async () => {
    if (!selectedApp || !adminNote.trim()) return;
    setUpdating(true);
    try {
      await updateDoc(doc(db, "creatorApplications", selectedApp.id), {
        adminNotes: adminNote,
        updatedAt: serverTimestamp()
      });
      setAdminNote("");
      setSelectedApp(prev => prev ? { ...prev, adminNotes: adminNote } : null);
    } catch (error) {
      console.error("Error saving note:", error);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this application?")) return;
    try {
      await deleteDoc(doc(db, "creatorApplications", id));
      if (selectedApp?.id === id) setSelectedApp(null);
    } catch (error) {
      console.error("Error deleting application:", error);
    }
  };

  const verifyUser = async (id: string) => {
    if (!selectedApp) return;
    setUpdating(true);
    try {
      // Logic would go here to update the actual user profile if they exist
      await updateDoc(doc(db, "creatorApplications", id), {
        isVerified: true,
        status: "approved",
        updatedAt: serverTimestamp()
      });
      setSelectedApp(prev => prev ? { ...prev, status: "approved" } : null);
    } catch (error) {
      console.error("Error verifying user:", error);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="p-8 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
           <div className="flex items-center gap-3 mb-2">
              <ShieldAlert className="w-5 h-5 text-indigo-500" />
              <h2 className="text-sm font-black uppercase tracking-[0.3em] text-white/40 italic">Control Node</h2>
           </div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter italic lg:text-5xl leading-none">Creator Applications</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-2">Vetting and onboarding new platform nodes</p>
        </div>

        <div className="flex items-center gap-4">
           <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
              <input 
                type="text" 
                placeholder="Lookup Applicant..."
                className="pl-12 pr-6 py-4 bg-slate-900 border border-white/5 rounded-2xl text-xs font-bold text-white uppercase tracking-widest focus:outline-none focus:border-indigo-500/50 transition-all w-64"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
           
           <div className="flex bg-slate-900 p-1 rounded-2xl border border-white/5">
              {(["all", "pending", "under_review", "approved"] as const).map((filter) => (
                 <button
                   key={filter}
                   onClick={() => setStatusFilter(filter)}
                   className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                     statusFilter === filter ? 'bg-white text-black' : 'text-slate-500 hover:text-white'
                   }`}
                 >
                    {filter.replace('_', ' ')}
                 </button>
              ))}
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Application List */}
        <div className={`lg:col-span- ${selectedApp ? 'lg:col-span-4' : 'lg:col-span-12'} transition-all duration-500`}>
          <div className="space-y-4">
            {filteredApps.map((app) => {
              const config = STATUS_CONFIG[app.status] || { label: app.status, bg: "bg-slate-500/10", text: "text-slate-400", icon: Clock };
              const Icon = config.icon || Activity;
              return (
                <motion.div
                  key={app.id}
                  layoutId={app.id}
                  onClick={() => setSelectedApp(app)}
                  className={`p-8 bg-slate-900 border transition-all cursor-pointer group rounded-[2.5rem] relative overflow-hidden ${
                    selectedApp?.id === app.id 
                      ? 'border-indigo-500 shadow-[0_0_40px_rgba(99,102,241,0.1)] ring-1 ring-indigo-500/30 bg-slate-900/80' 
                      : 'border-white/5 hover:border-white/10 hover:translate-y-[-2px]'
                  }`}
                >
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${config.bg} ${config.text} group-hover:scale-110 transition-transform duration-500`}>
                        <Icon className="w-7 h-7" />
                      </div>
                      <div>
                        <h3 className="text-base font-black text-white uppercase tracking-tight italic">{app.fullName}</h3>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">{app.joinAs.replace('_', ' ')}</p>
                      </div>
                    </div>
                    <span className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-[0.2em] ${config.bg} ${config.text} border border-current opacity-60`}>
                      {config.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-6 mb-6">
                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                       <MapPin className="w-3.5 h-3.5 text-rose-500" />
                       {app.city}, {app.country}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                       <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
                       {app.mainCategory}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-white/5 text-[9px] font-black text-slate-600 uppercase tracking-[0.2em]">
                    <div className="flex items-center gap-2">
                       <Clock className="w-3.5 h-3.5" />
                       {safeFormat(app.createdAt, 'MMM d, yyyy')}
                    </div>
                    <div className="flex items-center gap-2 group-hover:text-white transition-colors">
                       Details <ChevronRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${selectedApp?.id === app.id ? 'rotate-90' : ''}`} />
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {filteredApps.length === 0 && (
              <div className="p-32 text-center border-2 border-dashed border-white/5 rounded-[4rem]">
                 <Inbox className="w-16 h-16 text-slate-800 mx-auto mb-6" />
                 <h3 className="text-slate-500 font-black uppercase tracking-[0.3em] text-sm">Deployment Buffer Empty</h3>
                 <p className="text-slate-700 text-xs font-bold mt-2 uppercase tracking-widest italic">No pending applications found</p>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Application View */}
        <AnimatePresence>
          {selectedApp && (
            <motion.div 
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 50, opacity: 0 }}
              className="lg:col-span-8"
            >
              <div className="bg-slate-900 border border-white/10 rounded-[4rem] overflow-hidden sticky top-8 shadow-2xl flex flex-col max-h-[calc(100vh-100px)]">
                {/* Header Section */}
                <div className="p-10 border-b border-white/5 bg-slate-950/40 flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <button 
                      onClick={() => setSelectedApp(null)}
                      className="p-3 hover:bg-white/5 rounded-2xl text-slate-500 lg:hidden"
                    >
                      <ChevronRight className="w-6 h-6 rotate-180" />
                    </button>
                    <div className="flex items-center gap-5">
                       <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                          <User className="w-8 h-8 text-indigo-400" />
                       </div>
                       <div>
                         <h2 className="text-2xl font-black text-white uppercase tracking-tight italic leading-none">{selectedApp.fullName}</h2>
                         <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mt-2">{selectedApp.role}</p>
                       </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => verifyUser(selectedApp.id)}
                      className="p-4 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-all rounded-2xl group shadow-xl shadow-emerald-500/5"
                    >
                      <ShieldCheck className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    </button>
                    <button 
                      onClick={() => handleDelete(selectedApp.id)}
                      className="p-4 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all rounded-2xl group"
                    >
                      <Trash2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-10 space-y-12 custom-scrollbar">
                  {/* Strategic Overview Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     <div className="p-6 bg-white/[0.02] border border-white/5 rounded-[2rem]">
                        <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-2 italic">Application Origin</p>
                        <p className="text-xs font-black text-white uppercase tracking-tight flex items-center gap-2">
                           <MapPin className="w-3.5 h-3.5 text-rose-500" /> {selectedApp.city}, {selectedApp.country}
                        </p>
                     </div>
                     <div className="p-6 bg-white/[0.02] border border-white/5 rounded-[2rem]">
                        <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-2 italic">Join Intent</p>
                        <p className="text-xs font-black text-white uppercase tracking-tight flex items-center gap-2">
                           <Rocket className="w-3.5 h-3.5 text-indigo-500" /> {selectedApp.joinAs.replace('_', ' ')}
                        </p>
                     </div>
                     <div className="p-6 bg-white/[0.02] border border-white/5 rounded-[2rem]">
                        <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-2 italic">Specialization</p>
                        <p className="text-xs font-black text-white uppercase tracking-tight flex items-center gap-2">
                           <Star className="w-3.5 h-3.5 text-amber-500" /> {selectedApp.mainCategory}
                        </p>
                     </div>
                  </div>

                  {/* Core Content */}
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                     {/* Information Column */}
                     <div className="space-y-10">
                        <section>
                           <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                              <Target className="w-4 h-4" /> Personal Profile
                           </h4>
                           <div className="space-y-4">
                              <div className="p-6 bg-slate-950/30 rounded-[2.5rem] border border-white/5">
                                 <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-3 italic">Professional Biography</p>
                                 <p className="text-sm font-medium text-slate-300 leading-relaxed italic">"{selectedApp.shortBio}"</p>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                 <div className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl flex items-center gap-3">
                                    <Mail className="w-4 h-4 text-slate-500" />
                                    <span className="text-[11px] font-black text-white uppercase tracking-tight truncate">{selectedApp.email}</span>
                                 </div>
                                 <div className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl flex items-center gap-3">
                                    <Phone className="w-4 h-4 text-slate-500" />
                                    <span className="text-[11px] font-black text-white uppercase tracking-tight">{selectedApp.phone}</span>
                                 </div>
                              </div>
                           </div>
                        </section>

                        <section>
                           <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                              <Zap className="w-4 h-4" /> Skill Matrix & Capabilities
                           </h4>
                           <div className="flex flex-wrap gap-2 mb-6 text-sm">
                              {selectedApp.skills.map(skill => (
                                <span key={skill} className="px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl font-black uppercase text-[9px] tracking-widest">
                                   {skill}
                                </span>
                              ))}
                           </div>
                           <div className="p-6 bg-slate-950/30 border border-white/5 rounded-[2rem] space-y-4">
                              <div className="flex justify-between items-center py-1">
                                 <span className="text-[10px] font-black text-slate-600 uppercase italic">Tenure</span>
                                 <span className="text-xs font-black text-white uppercase tracking-tight">{selectedApp.yearsOfExperience || 'N/A'}</span>
                              </div>
                              <div className="flex justify-between items-center py-3 border-y border-white/5">
                                 <span className="text-[10px] font-black text-slate-600 uppercase italic">Operational Mode</span>
                                 <span className="text-xs font-black text-indigo-400 uppercase tracking-tight">{selectedApp.availability?.replace('_', ' ') || 'N/A'}</span>
                              </div>
                              {selectedApp.audienceSize && (
                                <div className="flex justify-between items-center py-1">
                                   <span className="text-[10px] font-black text-slate-600 uppercase italic">Network Size</span>
                                   <span className="text-xs font-black text-rose-500 uppercase tracking-tight">{selectedApp.audienceSize}</span>
                                </div>
                              )}
                           </div>
                        </section>
                     </div>

                     {/* Experience Column */}
                     <div className="space-y-10">
                        <section>
                           <h4 className="text-[10px] font-black text-purple-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                              <Crown className="w-4 h-4" /> Professional Node Access
                           </h4>
                           <div className="space-y-4">
                              <a 
                                href={selectedApp.portfolioLink} 
                                target="_blank" 
                                rel="noreferrer"
                                className="group block p-8 bg-indigo-600 text-white rounded-[2.5rem] relative overflow-hidden transition-all hover:bg-indigo-500"
                              >
                                 <div className="absolute right-[-10%] top-[-20%] w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform" />
                                 <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-4">
                                       <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Primary Portfolio HQ</span>
                                       <ExternalLink className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                    </div>
                                    <p className="text-lg font-black uppercase tracking-tight truncate pr-8">{selectedApp.portfolioLink}</p>
                                 </div>
                              </a>

                              <div className="grid grid-cols-2 gap-4">
                                 {[
                                   { label: "LinkedIn", link: selectedApp.linkedinLink, icon: Linkedin },
                                   { label: "Instagram", link: selectedApp.instagramLink, icon: Instagram },
                                   { label: "YouTube", link: selectedApp.youtubeLink, icon: Youtube },
                                   { label: "Codebase", link: selectedApp.githubLink, icon: Github }
                                 ].filter(social => social.link).map(social => (
                                   <a 
                                     key={social.label}
                                     href={social.link}
                                     target="_blank"
                                     rel="noreferrer"
                                     className="p-5 bg-white/[0.02] border border-white/5 rounded-3xl hover:bg-white/5 transition-all text-slate-400 hover:text-white flex flex-col gap-3 group"
                                   >
                                      <social.icon className="w-5 h-5 mb-1 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                                      <span className="text-[9px] font-black uppercase tracking-widest">{social.label}</span>
                                   </a>
                                 ))}
                              </div>
                           </div>
                        </section>

                        <section>
                           <h4 className="text-[10px] font-black text-white uppercase tracking-[0.3em] mb-6 flex items-center gap-2 italic">
                              <MessageSquare className="w-4 h-4" /> Transmission Meta
                           </h4>
                           <div className="p-8 bg-slate-950/50 rounded-[3rem] border border-white/10 space-y-6">
                              <div>
                                 <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-3 italic">Message for Admin</p>
                                 <p className="text-xs font-semibold text-white leading-relaxed">{selectedApp.adminMessage}</p>
                              </div>
                              {selectedApp.whyJoin && (
                                <div className="pt-6 border-t border-white/5">
                                   <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-3 italic">Strategic Intent</p>
                                   <p className="text-xs text-slate-400 font-medium leading-relaxed">{selectedApp.whyJoin}</p>
                                </div>
                              )}
                           </div>
                        </section>
                     </div>
                  </div>

                  {/* Operational Status Control */}
                  <section className="pt-12 border-t border-white/5">
                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        <div className="space-y-6">
                           <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-2">Protocol Command</h4>
                           <div className="grid grid-cols-2 gap-3">
                              {(Object.keys(STATUS_CONFIG) as CreatorApplicationStatus[]).map((status) => {
                                const sc = STATUS_CONFIG[status];
                                return (
                                  <button
                                    key={status}
                                    disabled={updating}
                                    onClick={() => handleUpdateStatus(selectedApp.id, status)}
                                    className={`px-4 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all border ${
                                      selectedApp.status === status 
                                        ? 'bg-white text-black border-white' 
                                        : 'bg-white/5 text-slate-500 border-white/5 hover:border-white/10 hover:text-white'
                                    }`}
                                  >
                                     {sc.label}
                                  </button>
                                );
                              })}
                           </div>
                        </div>

                        <div className="space-y-6">
                           <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em] mb-2 italic">Vetting Intelligence (Private)</h4>
                           <div className="relative group">
                              <textarea
                                rows={3}
                                placeholder="Add private intelligence about this applicant..."
                                className="w-full bg-slate-950/50 border border-white/5 rounded-[2.5rem] p-6 text-sm font-medium text-white placeholder:text-slate-800 outline-none focus:border-amber-500/30 transition-all resize-none shadow-inner"
                                value={adminNote}
                                onChange={e => setAdminNote(e.target.value)}
                              />
                              <div className="flex justify-between items-center mt-4 px-2">
                                 <div className="flex items-center gap-2 text-[8px] font-black text-slate-700 uppercase tracking-widest italic">
                                    <ShieldCheck className="w-3 h-3" /> Encrypted Admin Node
                                 </div>
                                 <button
                                   disabled={updating || !adminNote.trim()}
                                   onClick={handleSaveNote}
                                   className="px-6 py-2.5 bg-amber-500 text-black text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-amber-400 transition-all transform active:scale-95 disabled:opacity-30"
                                 >
                                    Log Intel
                                 </button>
                              </div>
                           </div>
                           {selectedApp.adminNotes && (
                              <div className="p-6 bg-amber-500/5 border border-amber-500/10 rounded-2xl mt-4">
                                 <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-2 italic">Intelligence History:</p>
                                 <p className="text-[11px] text-amber-500/80 font-mono leading-relaxed">{selectedApp.adminNotes}</p>
                              </div>
                           )}
                        </div>
                     </div>
                  </section>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
