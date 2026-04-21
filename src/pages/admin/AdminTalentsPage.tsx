import { useState, useEffect, useMemo } from "react";
import { 
  Sparkles, Zap, ShieldCheck, Crown, 
  ExternalLink, MessageSquare, Eye, 
  EyeOff, CheckCircle, XCircle, Search,
  Award, Target, Globe, Briefcase, Star
} from "lucide-react";
import { motion } from "motion/react";
import { collection, query, where, onSnapshot, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { UserProfile } from "../../types";

export default function AdminTalentsPage() {
  const [talents, setTalents] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    // Only fetch creators, developers, and freelancers
    const q = query(
      collection(db, "users"),
      where("role", "in", ["creator", "developer", "freelancer"])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTalents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as UserProfile)));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const filteredTalents = useMemo(() => {
    return talents.filter(t => {
      const matchesSearch = (t.displayName || t.fullName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (t.skills || []).some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = categoryFilter === "all" || t.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [talents, searchTerm, categoryFilter]);

  const toggleVisibility = async (uid: string, current: boolean) => {
    await updateDoc(doc(db, "users", uid), { visible: !current });
  };

  const handleUpdateStatus = async (uid: string, status: "approved" | "rejected") => {
    await updateDoc(doc(db, "users", uid), {
      verificationStatus: status,
      verified: status === "approved",
      updatedAt: new Date().toISOString()
    });
  };

  const toggleFeatured = async (uid: string, current: boolean) => {
    await updateDoc(doc(db, "users", uid), { isFeatured: !current });
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Talent Authority</h1>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-2">Resource Cluster: {filteredTalents.length} Elite Nodes</p>
        </div>
        <div className="flex gap-4">
           <div className="luxury-card !py-2 !px-5 flex items-center gap-3 border-amber-500/20 bg-amber-500/5">
              <Crown className="w-4 h-4 text-amber-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">Premium Pool: {talents.filter(t => t.isPremium).length}</span>
           </div>
        </div>
      </div>

      {/* Filters Overlay */}
      <section className="bg-slate-950/50 backdrop-blur-xl border border-white/5 p-6 rounded-[2rem] flex flex-col lg:flex-row items-center gap-6">
        <div className="relative flex-1 group w-full">
           <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within:text-indigo-400 transition-colors" />
           <input 
              type="text"
              placeholder="Filter by intelligence, skills, or designation..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900/40 border border-white/5 rounded-2xl py-4 pl-16 pr-6 text-base outline-none focus:border-indigo-500/50 transition-all font-medium"
           />
        </div>
        <select 
           value={categoryFilter}
           onChange={(e) => setCategoryFilter(e.target.value)}
           className="w-full lg:w-64 bg-slate-900/40 border border-white/5 text-slate-200 text-xs font-black uppercase tracking-widest rounded-2xl px-6 py-4 outline-none focus:border-indigo-500/50"
        >
           <option value="all">All Domains</option>
           <option value="UGC">UGC Creator</option>
           <option value="VFX">VFX Editing</option>
           <option value="AI">AI Engineering</option>
           <option value="Web">Full-Stack Dev</option>
        </select>
      </section>

      {/* Talent Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         {filteredTalents.map((t) => (
            <motion.div 
               key={t.uid}
               layout
               className="luxury-card group !p-0 overflow-hidden relative"
            >
               {t.isPremium && (
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent pointer-events-none" />
               )}
               
               <div className="flex flex-col md:flex-row h-full">
                  <div className="w-full md:w-[220px] relative aspect-square md:aspect-auto">
                     <img 
                        src={t.photoURL || `https://ui-avatars.com/api/?name=${t.displayName || t.fullName}&background=0D0D0D&color=fff`} 
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 opacity-60 group-hover:opacity-100 transition-all duration-700"
                        alt=""
                        referrerPolicy="no-referrer"
                     />
                     <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent md:bg-gradient-to-r" />
                     
                     <div className="absolute top-4 left-4 flex flex-col gap-2">
                        {t.isFeatured && (
                           <div className="p-2 bg-amber-500 text-black rounded-lg shadow-xl shadow-amber-500/20">
                              <Star className="w-3.5 h-3.5 fill-black" />
                           </div>
                        )}
                        {t.isPremium && (
                           <div className="p-2 bg-white text-black rounded-lg">
                              <Crown className="w-3.5 h-3.5 fill-black" />
                           </div>
                        )}
                     </div>
                  </div>

                  <div className="flex-1 p-8 flex flex-col">
                     <div className="flex justify-between items-start mb-6">
                        <div>
                           <div className="flex items-center gap-3 mb-1">
                              <h3 className="text-xl font-black text-white uppercase tracking-tight">{t.displayName || t.fullName}</h3>
                              {t.verified && <ShieldCheck className="w-4 h-4 text-emerald-400" />}
                           </div>
                           <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">{t.role} • {t.category || 'Domain Generalist'}</p>
                        </div>
                        <div className="text-right">
                           <p className="text-xs font-black text-white">${t.pricing?.hourly || 0}/hr</p>
                           <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest uppercase">Base Rate</p>
                        </div>
                     </div>

                     <p className="text-xs text-slate-400 font-medium leading-relaxed mb-6 line-clamp-2">
                        {t.bio || "No intelligence brief provided for this resource node."}
                     </p>

                     <div className="flex flex-wrap gap-2 mb-8 flex-1">
                        {(t.skills || []).slice(0, 4).map(skill => (
                           <span key={skill} className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[8px] font-black text-slate-500 uppercase tracking-widest">{skill}</span>
                        ))}
                     </div>

                     <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <button 
                           onClick={() => toggleFeatured(t.uid, t.isFeatured || false)}
                           className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                              t.isFeatured ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' : 'bg-white/5 border-white/5 text-slate-600 hover:text-white hover:border-white/20'
                           }`}
                        >
                           <Star className="w-4 h-4 mb-2" />
                           <span className="text-[8px] font-black uppercase tracking-widest">Spotlight</span>
                        </button>
                        <button 
                           onClick={() => toggleVisibility(t.uid, t.visible)}
                           className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                              t.visible ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                           }`}
                        >
                           {t.visible ? <Eye className="w-4 h-4 mb-2" /> : <EyeOff className="w-4 h-4 mb-2" />}
                           <span className="text-[8px] font-black uppercase tracking-widest">{t.visible ? 'Live' : 'Stealth'}</span>
                        </button>
                        <button 
                           onClick={() => handleUpdateStatus(t.uid, t.verificationStatus === 'approved' ? 'rejected' : 'approved')}
                           className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                              t.verificationStatus === 'approved' ? 'bg-indigo-500 text-white' : 'bg-white/5 border-white/5 text-slate-600 hover:text-white hover:border-white/20'
                           }`}
                        >
                           <Award className="w-4 h-4 mb-2" />
                           <span className="text-[8px] font-black uppercase tracking-widest">Verify</span>
                        </button>
                        <button className="flex flex-col items-center justify-center p-3 bg-white/5 border border-white/5 rounded-xl text-slate-600 hover:text-white hover:border-white/20 transition-all">
                           <MessageSquare className="w-4 h-4 mb-2" />
                           <span className="text-[8px] font-black uppercase tracking-widest">Comms</span>
                        </button>
                     </div>
                  </div>
               </div>
            </motion.div>
         ))}
      </section>
    </div>
  );
}
