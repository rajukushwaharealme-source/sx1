import { useState, useEffect, useMemo } from "react";
import { 
  CheckCircle, XCircle, Clock, Shield, 
  Search, Filter, ExternalLink, User,
  FileText, Activity, AlertCircle, Inbox,
  Link as LinkIcon, BadgeCheck, Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, query, where, onSnapshot, doc, updateDoc, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { UserProfile } from "../../types";
import { safeFormat } from "../../lib/utils";

export default function AdminApprovalsPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    // Fetch users who have requested verification or are pending
    const q = query(
      collection(db, "users"),
      where("verificationStatus", "==", "pending")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as UserProfile)));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleDecision = async (uid: string, status: "approved" | "rejected", feedback: string = "") => {
    try {
      await updateDoc(doc(db, "users", uid), {
        verificationStatus: status,
        verified: status === "approved",
        internalNotes: feedback,
        updatedAt: new Date().toISOString()
      });

      // Notify the user
      await addDoc(collection(db, "notifications"), {
        userId: uid,
        title: status === 'approved' ? 'Identity Verified' : 'Vetting Requirements Update',
        message: status === 'approved' 
          ? "Your identity has been verified by the central authority. Tactical badges deployed." 
          : `Audit results: Revision required. ${feedback}`,
        type: "verification_update",
        read: false,
        createdAt: serverTimestamp()
      });

      setSelectedUser(null);
    } catch (error) {
       console.error("Vetting decision failed:", error);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Security Vetting</h1>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-2">Queue Status: {users.length} Intelligence Nodes Awaiting Audit</p>
        </div>
        <div className="flex gap-4">
           <div className="luxury-card !py-2 !px-5 flex items-center gap-3 border-amber-500/20 bg-amber-500/5">
              <Shield className="w-4 h-4 text-amber-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">Security Clearance Level 4</span>
           </div>
        </div>
      </div>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-10">
         {/* Queue List */}
         <div className="xl:col-span-5 space-y-4">
            {users.map((u) => (
               <motion.div 
                  key={u.uid}
                  layout
                  onClick={() => setSelectedUser(u)}
                  className={`p-6 rounded-[2rem] border transition-all cursor-pointer flex items-center justify-between group ${
                     selectedUser?.uid === u.uid 
                     ? 'bg-white text-black border-white shadow-2xl' 
                     : 'bg-slate-950/50 border-white/5 text-slate-400 hover:border-white/20'
                  }`}
               >
                  <div className="flex items-center gap-4">
                     <div className="w-14 h-14 rounded-2xl bg-black border border-white/5 overflow-hidden group-hover:border-black/10 transition-all">
                        <img 
                          src={u.photoURL || `https://ui-avatars.com/api/?name=${u.displayName}&background=0D0D0D&color=fff`} 
                          className="w-full h-full object-cover" 
                          alt=""
                        />
                     </div>
                     <div>
                        <h3 className={`text-base font-black uppercase tracking-tight ${selectedUser?.uid === u.uid ? 'text-black' : 'text-white'}`}>{u.displayName || u.fullName}</h3>
                        <p className={`text-[9px] font-black uppercase tracking-widest ${selectedUser?.uid === u.uid ? 'text-black/40' : 'text-indigo-400'}`}>{u.role} • Initiated {safeFormat(u.createdAt, 'MMM d')}</p>
                     </div>
                  </div>
                  <div className={`p-3 rounded-xl ${selectedUser?.uid === u.uid ? 'bg-black/5' : 'bg-white/5'}`}>
                     <Zap className={`w-5 h-5 ${selectedUser?.uid === u.uid ? 'text-black' : 'text-amber-500'}`} />
                  </div>
               </motion.div>
            ))}

            {users.length === 0 && (
               <div className="py-24 text-center glassmatic-card border-dashed">
                  <BadgeCheck className="w-16 h-16 text-slate-800 mx-auto mb-6 opacity-20" />
                  <p className="text-xs font-black text-slate-700 uppercase tracking-widest">Queue Clear: All Identity Clusters Unified.</p>
               </div>
            )}
         </div>

         {/* Vetting Detail Pane */}
         <div className="xl:col-span-7">
            <AnimatePresence mode="wait">
               {selectedUser ? (
                  <motion.div 
                     key="detail"
                     initial={{ opacity: 0, scale: 0.95 }}
                     animate={{ opacity: 1, scale: 1 }}
                     exit={{ opacity: 0, scale: 0.95 }}
                     className="luxury-card border-indigo-500/20"
                  >
                     <div className="flex items-center justify-between mb-8 pb-8 border-b border-white/5">
                        <div className="flex items-center gap-6">
                           <div className="w-20 h-20 rounded-3xl bg-slate-900 border border-white/10 overflow-hidden shadow-2xl">
                              <img src={selectedUser.photoURL || `https://ui-avatars.com/api/?name=${selectedUser.displayName || 'User'}&background=0D0D0D&color=fff`} className="w-full h-full object-cover" alt="" />
                           </div>
                           <div>
                              <h2 className="text-3xl font-black text-white uppercase tracking-tighter">{selectedUser.displayName}</h2>
                              <div className="flex items-center gap-4 mt-1">
                                 <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{selectedUser.role} Profile</span>
                                 <div className="w-1 h-1 rounded-full bg-white/10" />
                                 <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{selectedUser.email}</span>
                              </div>
                           </div>
                        </div>
                        <div className="text-right">
                           <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-2">Internal Index</p>
                           <p className="text-xs font-black text-white italic">{(selectedUser.uid || '').slice(0, 16)}</p>
                        </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
                        <div className="space-y-6">
                           <p className="micro-label opacity-40 uppercase tracking-[0.2em]">Resource Bio</p>
                           <p className="text-xs text-slate-400 leading-relaxed font-medium italic">
                              "{selectedUser.bio || 'Zero intelligence data provided in bio cluster.'}"
                           </p>
                           
                           <p className="micro-label opacity-40 uppercase tracking-[0.2em] mt-8">Intelligence Skills</p>
                           <div className="flex flex-wrap gap-2">
                              {selectedUser.skills?.map(s => (
                                 <span key={s} className="px-3 py-1 bg-indigo-500/5 border border-indigo-500/20 rounded-lg text-[9px] font-black text-indigo-400 uppercase tracking-widest">{s}</span>
                              ))}
                           </div>
                        </div>

                        <div className="space-y-6">
                           <p className="micro-label opacity-40 uppercase tracking-[0.2em]">External Artifacts</p>
                           <div className="space-y-3">
                              {selectedUser.portfolioLinks?.map((link, i) => (
                                 <a 
                                   key={i} 
                                   href={link} 
                                   target="_blank" 
                                   className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl group hover:border-white transition-all"
                                 >
                                    <div className="flex items-center gap-3">
                                       <LinkIcon className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                                       <span className="text-[10px] font-black text-slate-400 group-hover:text-white uppercase tracking-widest truncate max-w-[150px]">Asset Node {i+1}</span>
                                    </div>
                                    <ExternalLink className="w-3.5 h-3.5 text-slate-700" />
                                 </a>
                              ))}
                              {(!selectedUser.portfolioLinks || selectedUser.portfolioLinks.length === 0) && (
                                 <p className="text-xs font-medium text-slate-700 italic">No external artifacts linked for audit.</p>
                              )}
                           </div>
                        </div>
                     </div>

                     <div className="space-y-6 bg-slate-900 border border-white/5 rounded-[2rem] p-8">
                        <div>
                           <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2 block mb-4">Vetting Commentary / Rejection Logic</label>
                           <textarea 
                              placeholder="Enter audit intelligence or rejection requirements..."
                              id="audit-notes"
                              className="w-full bg-slate-950 border border-white/5 rounded-xl p-4 text-sm text-slate-300 min-h-[100px] outline-none focus:border-indigo-500/50 transition-all"
                           />
                        </div>
                        <div className="flex gap-4">
                           <button 
                              onClick={() => {
                                 const notes = (document.getElementById('audit-notes') as HTMLTextAreaElement).value;
                                 handleDecision(selectedUser.uid, 'rejected', notes);
                              }}
                              className="flex-1 py-4 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/20 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all"
                           >
                              Reject Identity
                           </button>
                           <button 
                              onClick={() => {
                                 const notes = (document.getElementById('audit-notes') as HTMLTextAreaElement).value;
                                 handleDecision(selectedUser.uid, 'approved', notes);
                              }}
                              className="flex-[2] py-4 bg-emerald-500 hover:bg-emerald-400 text-black rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 active:scale-95 transition-all"
                           >
                              Deploy Trust Batch
                           </button>
                        </div>
                     </div>
                  </motion.div>
               ) : (
                  <div className="h-full flex flex-col items-center justify-center p-20 text-center glassmatic-card border-dashed">
                     <Shield className="w-16 h-16 text-slate-800 mx-auto mb-8 opacity-20" />
                     <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-4">Security Node Idle</h3>
                     <p className="max-w-xs text-xs font-black text-slate-700 uppercase tracking-widest leading-loose">
                        Select a pending identity cluster from the queue <br /> to initiate system vetting.
                     </p>
                  </div>
               )}
            </AnimatePresence>
         </div>
      </section>
    </div>
  );
}
