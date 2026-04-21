import { useState, useEffect, useMemo } from "react";
import { 
  Users, Search, Filter, MoreVertical, 
  ShieldCheck, ShieldAlert, Ban, Trash2, 
  Eye, CheckCircle, XCircle, Star, 
  Activity, Clock, Mail, Shield, Crown,
  CheckSquare, Square, Send, MessageSquare,
  X, Radio, Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc, serverTimestamp, addDoc, writeBatch } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { UserProfile, UserRole } from "../../types";
import { safeFormat } from "../../lib/utils";
import { useAuth } from "../../contexts/AuthContext";

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "online" | "banned" | "verified">("all");
  
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageData, setMessageData] = useState({ title: "", content: "" });
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as unknown as UserProfile)));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch = (u.displayName || u.fullName || u.email || "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      const matchesStatus = 
        statusFilter === "all" || 
        (statusFilter === "online" && u.isOnline) ||
        (statusFilter === "banned" && u.banned) ||
        (statusFilter === "verified" && u.verified);
      
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchTerm, roleFilter, statusFilter]);

  const toggleSelectAll = () => {
    if (selectedUserIds.length === filteredUsers.length) {
      setSelectedUserIds([]);
    } else {
      setSelectedUserIds(filteredUsers.map(u => u.uid));
    }
  };

  const toggleSelectUser = (uid: string) => {
    setSelectedUserIds(prev => 
      prev.includes(uid) ? prev.filter(id => id !== uid) : [...prev, uid]
    );
  };

  const handleUpdateUser = async (uid: string, data: Partial<UserProfile>) => {
    try {
      await updateDoc(doc(db, "users", uid), {
        ...data,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Update failed:", error);
    }
  };

  const handleDeleteUser = async (uid: string) => {
    if (!confirm("Are you sure you want to delete this user? This action is irreversible.")) return;
    try {
      await deleteDoc(doc(db, "users", uid));
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const handleSendMessage = async () => {
    if (!messageData.title || !messageData.content || selectedUserIds.length === 0) return;
    setIsSending(true);

    try {
      const batch = writeBatch(db);
      selectedUserIds.forEach(targetId => {
        const notifRef = doc(collection(db, "notifications"));
        batch.set(notifRef, {
          userId: targetId,
          title: messageData.title,
          message: messageData.content,
          type: "message",
          read: false,
          link: "/inbox?tab=notifications",
          createdAt: serverTimestamp()
        });
      });

      await batch.commit();
      setShowMessageModal(false);
      setMessageData({ title: "", content: "" });
      setSelectedUserIds([]);
      alert(`Directive transmitted to ${selectedUserIds.length} nodes successfully.`);
    } catch (error) {
      console.error("Message failed:", error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">User Directory</h1>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest leading-loose">Database Status: Online • Total Records: {users.length}</p>
        </div>
        <div className="flex gap-4">
           {selectedUserIds.length > 0 && (
              <motion.button 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => setShowMessageModal(true)}
                className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-indigo-500/20 transition-all"
              >
                <Send className="w-4 h-4" />
                Message ({selectedUserIds.length})
              </motion.button>
           )}
           <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Online Now: {users.filter(u => u.isOnline).length}</span>
           </div>
        </div>
      </div>

      {/* Filters Bar */}
      <section className="bg-slate-950 border border-white/5 p-4 rounded-2xl flex flex-col lg:flex-row items-center gap-4">
        <div className="relative flex-1 group w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-indigo-400 transition-colors" />
          <input 
            type="text"
            placeholder="Search by name, email, or identity..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-sm outline-none focus:border-indigo-500/50 transition-all"
          />
        </div>
        <div className="flex items-center gap-4 w-full lg:w-auto overflow-x-auto no-scrollbar pb-2 lg:pb-0">
          <div className="flex bg-slate-900/50 p-1 rounded-xl border border-white/5">
            {['all', 'creator', 'developer', 'freelancer', 'brand'].map((role) => (
              <button
                key={role}
                onClick={() => setRoleFilter(role as any)}
                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                  roleFilter === role ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-200'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="bg-slate-900/50 border border-white/5 text-slate-500 text-[10px] font-black uppercase tracking-widest rounded-xl px-4 py-2 outline-none focus:border-indigo-500/50"
          >
            <option value="all">Every Condition</option>
            <option value="online">Online Active</option>
            <option value="verified">Verified Tier</option>
            <option value="banned">Terminated/Banned</option>
          </select>
        </div>
      </section>

      {/* Users Table */}
      <section className="luxury-card !p-0 overflow-hidden min-h-[600px]">
        <div className="overflow-x-auto">
           <table className="w-full text-left">
              <thead>
                 <tr className="bg-slate-950/50 border-b border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500">
                    <th className="px-6 py-5">Identity Node</th>
                    <th className="px-6 py-5">Role/Access</th>
                    <th className="px-6 py-5">Status</th>
                    <th className="px-6 py-5">Activity Metrics</th>
                    <th className="px-6 py-5 text-right">Operations</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                 {filteredUsers.map((u) => (
                    <tr key={u.uid} className="group hover:bg-white/[0.01] transition-colors">
                       <td className="px-6 py-6">
                          <div className="flex items-center gap-4">
                             <div className="relative">
                                <div className="w-12 h-12 rounded-xl bg-slate-900 border border-white/10 overflow-hidden relative group-hover:border-indigo-500/50 transition-all">
                                   <img 
                                      src={u.photoURL || `https://ui-avatars.com/api/?name=${u.displayName || u.fullName}&background=0D0D0D&color=fff`} 
                                      className="w-full h-full object-cover"
                                      alt=""
                                      referrerPolicy="no-referrer"
                                   />
                                </div>
                                {u.isOnline && (
                                   <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#050505] rounded-full flex items-center justify-center">
                                      <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                   </div>
                                )}
                             </div>
                             <div className="flex flex-col">
                                <div className="flex items-center gap-2">
                                   <span className="text-sm font-black text-white uppercase tracking-tight">{u.displayName || u.fullName}</span>
                                   {u.verified && <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />}
                                   {u.isPremium && <Crown className="w-3.5 h-3.5 text-amber-500" />}
                                </div>
                                <span className="text-[10px] font-medium text-slate-500 lowercase">{u.email}</span>
                             </div>
                          </div>
                       </td>
                       <td className="px-6 py-6">
                          <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${
                             u.role === 'brand' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' :
                             u.role === 'creator' ? 'bg-purple-500/5 border-purple-500/20 text-purple-400' :
                             u.role === 'developer' ? 'bg-amber-500/5 border-amber-500/20 text-amber-400' :
                             'bg-slate-500/5 border-slate-500/20 text-slate-400'
                          }`}>
                             {u.role}
                          </span>
                       </td>
                       <td className="px-6 py-6">
                          <div className="flex items-center gap-3">
                             {u.banned ? (
                                <div className="flex items-center gap-1.5 text-rose-500 px-2 py-0.5 bg-rose-500/10 rounded-md border border-rose-500/20">
                                   <Ban className="w-3 h-3" />
                                   <span className="text-[9px] font-black uppercase">Terminated</span>
                                </div>
                             ) : u.onboarded ? (
                                <div className="flex items-center gap-1.5 text-emerald-500 px-2 py-0.5 bg-emerald-500/10 rounded-md border border-emerald-500/20">
                                   <CheckCircle className="w-3 h-3" />
                                   <span className="text-[9px] font-black uppercase">Functional</span>
                                </div>
                             ) : (
                                <div className="flex items-center gap-1.5 text-amber-500 px-2 py-0.5 bg-amber-500/10 rounded-md border border-amber-500/20">
                                   <Clock className="w-3 h-3" />
                                   <span className="text-[9px] font-black uppercase">Initializing</span>
                                </div>
                             )}
                          </div>
                       </td>
                       <td className="px-6 py-6">
                          <div className="flex flex-col gap-1">
                             <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase font-black">
                                <Activity className="w-3 h-3 text-indigo-400" />
                                <span>Pulse: {u.profileCompletion || 0}%</span>
                             </div>
                             <div className="flex items-center gap-2 text-[10px] text-slate-600 uppercase font-black">
                                <Clock className="w-3 h-3" />
                                <span>Seen: {u.lastActive ? safeFormat(u.lastActive, 'MMM d, HH:mm') : 'Never'}</span>
                             </div>
                          </div>
                       </td>
                       <td className="px-6 py-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                             <button 
                                onClick={(e) => {
                                   e.stopPropagation();
                                   setSelectedUserIds([u.uid]);
                                   setShowMessageModal(true);
                                }}
                                className="p-2 text-slate-500 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all"
                                title="Secure Message"
                             >
                                <Mail className="w-4 h-4" />
                             </button>
                             <button 
                                onClick={() => handleUpdateUser(u.uid, { verified: !u.verified })}
                                className={`p-2 rounded-lg transition-all ${u.verified ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-600 hover:text-white hover:bg-white/5'}`}
                                title="Toggle Trust Batch"
                             >
                                <Shield className="w-4 h-4" />
                             </button>
                             <button 
                                onClick={() => handleUpdateUser(u.uid, { isFeatured: !u.isFeatured })}
                                className={`p-2 rounded-lg transition-all ${u.isFeatured ? 'text-amber-400 bg-amber-500/10' : 'text-slate-600 hover:text-white hover:bg-white/5'}`}
                                title="Feature on System"
                             >
                                <Star className="w-4 h-4" />
                             </button>
                             <button 
                                onClick={() => handleUpdateUser(u.uid, { banned: !u.banned })}
                                className={`p-2 rounded-lg transition-all ${u.banned ? 'text-rose-500 bg-rose-500/10' : 'text-slate-600 hover:text-rose-500 hover:bg-rose-500/5'}`}
                                title="Terminate Access"
                             >
                                <Ban className="w-4 h-4" />
                             </button>
                             <button 
                                onClick={() => handleDeleteUser(u.uid)}
                                className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-600/5 rounded-lg transition-all"
                                title="Purge Data"
                             >
                                <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                       </td>
                    </tr>
                 ))}
              </tbody>
           </table>
           {filteredUsers.length === 0 && (
              <div className="py-20 text-center">
                 <Users className="w-16 h-16 text-slate-800 mx-auto mb-6 opacity-20" />
                 <p className="text-xl font-black text-slate-700 uppercase tracking-tighter">No intelligence metadata matches your query.</p>
              </div>
           )}
        </div>
      </section>

      {/* Message Modal */}
      <AnimatePresence>
         {showMessageModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-2xl">
               <motion.div 
                 initial={{ opacity: 0, scale: 0.9, y: 20 }}
                 animate={{ opacity: 1, scale: 1, y: 0 }}
                 exit={{ opacity: 0, scale: 0.9, y: 20 }}
                 className="w-full max-w-xl bg-slate-950 border border-white/10 rounded-[2.5rem] p-10 overflow-hidden relative shadow-[0_0_100px_rgba(79,70,229,0.2)]"
               >
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
                  
                  <div className="flex items-center justify-between mb-10">
                    <div className="flex items-center gap-4">
                       <div className="p-3 bg-indigo-500/10 rounded-xl">
                          <Radio className="w-6 h-6 text-indigo-400" />
                       </div>
                       <div>
                          <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Secure Messaging</h2>
                          <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Targeting {selectedUserIds.length} Nodes</p>
                       </div>
                    </div>
                    <button 
                      onClick={() => setShowMessageModal(false)}
                      className="p-3 hover:bg-white/5 rounded-full text-slate-500 transition-all"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="space-y-6">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">Intel Header</label>
                        <input 
                           type="text"
                           placeholder="Enter directive title..."
                           value={messageData.title}
                           onChange={(e) => setMessageData(prev => ({ ...prev, title: e.target.value }))}
                           className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-4 px-6 text-sm text-white outline-none focus:border-indigo-500/50 transition-all font-bold uppercase tracking-tight"
                        />
                     </div>

                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">Operational Data</label>
                        <textarea 
                           placeholder="Enter detailed system directive..."
                           value={messageData.content}
                           onChange={(e) => setMessageData(prev => ({ ...prev, content: e.target.value }))}
                           className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-4 px-6 text-sm text-slate-200 min-h-[150px] outline-none focus:border-indigo-500/50 transition-all font-medium"
                        />
                     </div>

                     <div className="flex gap-4 mt-10">
                        <button 
                           onClick={() => setShowMessageModal(false)}
                           className="flex-1 py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 transition-all"
                        >
                           Abort
                        </button>
                        <button 
                           onClick={handleSendMessage}
                           disabled={isSending}
                           className="flex-[2] py-4 bg-indigo-500 hover:bg-indigo-400 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-indigo-500/20 active:scale-95 transition-all disabled:opacity-50"
                        >
                           {isSending ? 'Sending...' : 'Initialize Transmission'}
                        </button>
                     </div>
                  </div>
               </motion.div>
            </div>
         )}
      </AnimatePresence>
    </div>
  );
}
