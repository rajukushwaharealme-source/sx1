import { useState, useEffect, useMemo } from "react";
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import { UserProfile, ChatThread } from "../types";
import { Search, Star, ShieldCheck, Users, Crown, Zap, Sparkles, MessageSquare, TrendingUp, AlertTriangle } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function TalentDirectory() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [talents, setTalents] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  const startConversation = async (talent: UserProfile) => {
    if (!user || !profile) {
      navigate('/login');
      return;
    }

    // Check if thread exists
    const q = query(
      collection(db, "chatThreads"),
      where("participants", "array-contains", user.uid)
    );
    const snap = await getDocs(q);
    const existingThread = snap.docs.find(doc => {
      const thread = doc.data() as ChatThread;
      return thread.participants.includes(talent.uid);
    });

    if (existingThread) {
      navigate(`/inbox?thread=${existingThread.id}`);
      return;
    }

    // Create new thread
    const newThread = {
      participants: [user.uid, talent.uid],
      participantDetails: {
        [user.uid]: {
          displayName: profile.displayName || profile.fullName,
          photoURL: profile.photoURL || "",
          role: profile.role
        },
        [talent.uid]: {
          displayName: talent.displayName || talent.fullName,
          photoURL: talent.photoURL || "",
          role: talent.role
        }
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      active: true
    };

    const docRef = await addDoc(collection(db, "chatThreads"), newThread);
    // Send initial system message
    await addDoc(collection(db, "chatMessages"), {
      threadId: docRef.id,
      senderId: "system",
      text: "Conversation initialized.",
      type: "system",
      readBy: [user.uid],
      createdAt: serverTimestamp()
    });

    navigate(`/inbox?thread=${docRef.id}`);
  };

  useEffect(() => {
    const q = query(
      collection(db, "users"),
      where("onboarded", "==", true),
      where("visible", "==", true)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as UserProfile));
      // Exclude brands and admins from talent directory
      setTalents(data.filter(u => u.role !== 'brand' && u.role !== 'admin'));
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const filteredTalents = useMemo(() => {
    let list = talents.filter(t => {
      const matchesSearch = (t.displayName || "").toLowerCase().includes(search.toLowerCase()) || 
                            (t.bio || "").toLowerCase().includes(search.toLowerCase());
      const matchesRole = roleFilter === "all" || t.role === roleFilter;
      return matchesSearch && matchesRole;
    });

    // Priority sorting: Featured -> Premium -> Normal (using priorityScore)
    return list.sort((a, b) => {
      const scoreA = (a.isFeatured ? 1000 : 0) + (a.isPremium ? 500 : 0) + (a.priorityScore || 0);
      const scoreB = (b.isFeatured ? 1000 : 0) + (b.isPremium ? 500 : 0) + (b.priorityScore || 0);
      return scoreB - scoreA;
    });
  }, [talents, search, roleFilter]);

  return (
    <div className="pt-32 pb-20 min-h-screen bg-slate-950">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="max-w-xl">
            <h1 className="text-3xl md:text-5xl font-black mb-4 tracking-tighter text-white">Curated Talent</h1>
            <p className="text-slate-500 font-medium">Browse our hand-vetted network of global creators and engineers.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 md:gap-4 bg-slate-900/50 p-2 rounded-2xl border border-white/5 backdrop-blur-xl">
            {['all', 'creator', 'developer', 'freelancer'].map(role => (
              <button
                key={role}
                onClick={() => setRoleFilter(role)}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                  roleFilter === role 
                  ? 'bg-white text-slate-950 shadow-lg' 
                  : 'text-slate-500 hover:text-white'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Section Banner */}
        {roleFilter === 'all' && search === "" && filteredTalents.some(t => t.isFeatured) && (
           <div className="mb-20">
              <div className="flex items-center gap-4 mb-8">
                 <Sparkles className="w-5 h-5 text-indigo-400" />
                 <h2 className="text-2xl font-black text-white uppercase tracking-tight">Handpicked Spotlight</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 {filteredTalents.filter(t => t.isFeatured).slice(0, 2).map(talent => (
                    <motion.div 
                      key={`featured-${talent.id}`}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative h-[300px] md:h-[400px] rounded-[2rem] md:rounded-[3rem] overflow-hidden group cursor-pointer border border-indigo-500/30"
                    >
                       <img 
                         src={talent.photoURL || `https://ui-avatars.com/api/?name=${talent.displayName}&background=0D0D0D&color=fff`} 
                         className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 opacity-60 group-hover:opacity-100"
                         alt={talent.displayName}
                         referrerPolicy="no-referrer"
                       />
                       <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                       <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.8)]" />
                       
                       <div className="absolute top-6 left-6 md:top-8 md:left-8">
                          <div className="h-8 md:h-10 px-4 md:px-5 bg-indigo-600 rounded-full flex items-center gap-2 shadow-[0_0_30px_rgba(79,70,229,0.5)] border border-indigo-400/30">
                             <Zap className="w-3 md:w-4 h-3 md:h-4 text-white fill-white" />
                             <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] text-white">Elite Spotlight</span>
                          </div>
                       </div>

                       <div className="absolute bottom-6 left-6 right-6 md:bottom-8 md:left-8 md:right-8">
                          <h3 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter mb-2 italic">{talent.displayName}</h3>
                          <div className="flex items-center gap-3 md:gap-4">
                             <p className="text-indigo-400 font-bold uppercase tracking-widest text-[10px] md:text-xs">{talent.role} • Starting ${talent.pricing?.hourly}/hr</p>
                             <div className="h-1 w-1 rounded-full bg-white/20" />
                             <div className="flex items-center gap-1.5">
                                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                                <span className="text-xs font-black text-white">5.0</span>
                             </div>
                          </div>
                       </div>
                    </motion.div>
                 ))}
              </div>
           </div>
        )}

        {/* Search */}
        <div className="mb-12 relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
          <input
            type="text"
            placeholder="Search by name, expertise, or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950/50 border border-white/5 hover:border-white/10 focus:border-indigo-500/50 rounded-[2rem] py-6 pl-16 pr-8 text-xl text-white transition-all outline-none placeholder:text-slate-700"
          />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="luxury-card overflow-hidden !p-0 animate-pulse">
                <div className="aspect-[4/3] bg-slate-900" />
                <div className="p-8 space-y-4">
                  <div className="h-8 bg-slate-900 rounded-xl w-3/4" />
                  <div className="h-4 bg-slate-900 rounded-lg w-1/2" />
                  <div className="space-y-2 pt-4">
                    <div className="h-3 bg-slate-900 rounded-full w-full" />
                    <div className="h-3 bg-slate-900 rounded-full w-5/6" />
                  </div>
                  <div className="flex gap-2 pt-4">
                    <div className="h-6 bg-slate-900 rounded-full w-16" />
                    <div className="h-6 bg-slate-900 rounded-full w-16" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredTalents.length === 0 ? (
          <div className="text-center py-40 glassmatic rounded-[3rem]">
             <Users className="w-16 h-16 text-slate-700 mx-auto mb-6" />
             <h3 className="text-2xl font-bold text-slate-400">No matches discovered</h3>
             <p className="text-slate-600 mt-2">Refine your search parameters to explore the network.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTalents.map((talent) => (
              <motion.div
                key={talent.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                layout
                className={`luxury-card group overflow-hidden !p-0 relative transition-all duration-500 ${
                  talent.isPremium 
                  ? 'border-amber-500/20 shadow-[0_0_50px_rgba(245,158,11,0.05)]' 
                  : ''
                }`}
              >
                {talent.isPremium && (
                   <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent pointer-events-none" />
                )}
                
                <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden">
                  <img
                    src={talent.photoURL || `https://ui-avatars.com/api/?name=${talent.displayName}&background=0D0D0D&color=fff`}
                    alt={talent.displayName}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-100"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                  
                  <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                     <div className="h-8 px-3 glassmatic-light rounded-full flex items-center gap-1.5 border border-white/10">
                       <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                       <span className="text-xs font-black">5.0</span>
                     </div>
                     {talent.isPremium && (
                        <div className="h-8 px-3 bg-amber-500 text-black rounded-full flex items-center gap-1.5 shadow-xl shadow-amber-500/20 border border-white/20">
                           <Crown className="w-3.5 h-3.5 fill-black" />
                           <span className="text-[9px] font-black uppercase tracking-widest">Premium Elite</span>
                        </div>
                     )}
                  </div>

                   {talent.verified && (
                    <div className="absolute top-4 left-4 flex flex-col gap-2">
                       <div className="h-8 px-3 bg-indigo-600 rounded-full flex items-center gap-1.5 shadow-lg shadow-indigo-600/20 border border-indigo-400/30">
                         <ShieldCheck className="w-4 h-4 text-white" />
                         <span className="text-[10px] font-black uppercase tracking-widest text-white">Verified</span>
                       </div>
                       {talent.trustScore && talent.trustScore > 70 && (
                          <div className="h-6 px-2.5 bg-black/40 backdrop-blur-md rounded-full flex items-center gap-1.5 border border-white/10 self-start">
                             <TrendingUp className="w-3 h-3 text-indigo-400" />
                             <span className="text-[8px] font-black text-white/70 uppercase tracking-widest">{talent.trustScore} Trust Index</span>
                          </div>
                       )}
                       {talent.suspiciousFlags && talent.suspiciousFlags.length > 0 && (
                          <div className="h-6 px-2.5 bg-rose-500/20 backdrop-blur-md rounded-full flex items-center gap-1.5 border border-rose-500/30 self-start">
                             <AlertTriangle className="w-3 h-3 text-rose-500" />
                             <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest">Audit Signal Active</span>
                          </div>
                       )}
                    </div>
                  )}
                </div>

                <div className="p-6 md:p-8 relative">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl md:text-2xl font-black text-white mb-1 group-hover:text-indigo-400 transition-colors uppercase tracking-tight">{talent.displayName}</h3>
                      <p className="text-[11px] md:text-sm font-bold text-slate-500 uppercase tracking-widest">{talent.role}</p>
                    </div>
                    <div className="text-right">
                       <p className="micro-label mb-1 uppercase text-[8px] md:text-[9px]">Starting At</p>
                       <p className="text-lg md:text-xl font-black text-white">${talent.pricing?.hourly || 50}<span className="text-[10px] text-slate-500"> /hr</span></p>
                    </div>
                  </div>

                  <p className="text-slate-400 text-sm leading-relaxed mb-8 line-clamp-2 font-medium">
                    {talent.bio || "No biography provided yet."}
                  </p>

                  <div className="space-y-6">
                    <div className="flex flex-wrap gap-2">
                      {(talent.skills || []).slice(0, 4).map(skill => (
                        <span key={skill} className="px-3 py-1 bg-white/5 border border-white/5 rounded-full text-[10px] font-bold text-slate-500 hover:text-white hover:border-white/20 transition-all uppercase tracking-wider">{skill}</span>
                      ))}
                    </div>

                    <div className="flex gap-4">
                      <button 
                        onClick={() => startConversation(talent)}
                        className="p-4 glassmatic-light hover:bg-white text-white hover:text-slate-950 rounded-2xl transition-all border border-white/10 active:scale-95"
                        title="Direct Comms"
                      >
                         <MessageSquare className="w-5 h-5" />
                      </button>
                      <button className={`flex-1 py-4 rounded-2xl font-black text-sm transition-all border active:scale-95 ${
                        talent.isPremium 
                        ? 'bg-amber-500 text-black border-amber-400 hover:bg-amber-400 shadow-[0_10px_30px_rgba(245,158,11,0.2)]'
                        : 'glassmatic-light hover:bg-white text-white hover:text-slate-950 border-white/10'
                      }`}>
                        Request Engagement
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
