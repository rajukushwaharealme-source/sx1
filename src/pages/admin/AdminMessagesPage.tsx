import { useState, useEffect, useRef, useMemo } from "react";
import { 
  MessageSquare, Send, Users, Sparkles, 
  Zap, UserCheck, Search, Filter, 
  MoreVertical, Clock, CheckCircle2, 
  ShieldCheck, AlertCircle, Inbox,
  Terminal, ArrowLeft, Radio, Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  collection, query, where, onSnapshot, 
  orderBy, addDoc, serverTimestamp, doc, 
  updateDoc, deleteDoc, limit, getDocs, Timestamp,
  writeBatch
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import { ChatThread, ChatMessage, UserProfile, UserRole } from "../../types";
import { useAuth } from "../../contexts/AuthContext";
import { safeFormat } from "../../lib/utils";

export default function AdminMessagesPage() {
  const { user, profile } = useAuth();
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [searchThreads, setSearchThreads] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastData, setBroadcastData] = useState({ title: "", content: "", targetRole: "all" as UserRole | "all" });
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(collection(db, "chatThreads"), orderBy("updatedAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setThreads(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as ChatThread)));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!activeThreadId) return;
    const q = query(
      collection(db, "chatMessages"), 
      where("threadId", "==", activeThreadId)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as ChatMessage));
      const sortedData = data.sort((a, b) => {
        const timeA = (a.createdAt as any) instanceof Timestamp ? (a.createdAt as any).toMillis() : 0;
        const timeB = (b.createdAt as any) instanceof Timestamp ? (b.createdAt as any).toMillis() : 0;
        return timeA - timeB;
      });
      setMessages(sortedData);
    });
    return unsubscribe;
  }, [activeThreadId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const activeThread = useMemo(() => 
    threads.find(t => t.id === activeThreadId),
    [threads, activeThreadId]
  );

  const filteredThreads = useMemo(() => {
    return threads.filter(t => {
      const details = Object.values(t.participantDetails || {}) as any[];
      const matchesSearch = details.some(d => d.displayName?.toLowerCase().includes(searchThreads.toLowerCase()));
      const matchesRole = roleFilter === 'all' || details.some(d => d.role === roleFilter);
      return matchesSearch && matchesRole;
    });
  }, [threads, searchThreads, roleFilter]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !activeThreadId || !user) return;

    const messageData = {
      threadId: activeThreadId,
      senderId: user.uid,
      text: newMessage,
      type: "text" as const,
      readBy: [user.uid],
      createdAt: serverTimestamp(),
    };

    setNewMessage("");
    await addDoc(collection(db, "chatMessages"), messageData);
    await updateDoc(doc(db, "chatThreads", activeThreadId), {
      lastMessage: {
        text: newMessage,
        senderId: user.uid,
        createdAt: new Date().toISOString(),
      },
      updatedAt: serverTimestamp(),
    });
  };

  const deleteMessage = async (msgId: string) => {
    if (!confirm("Are you sure you want to purge this transmission from history?")) return;
    try {
      await deleteDoc(doc(db, "chatMessages", msgId));
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const handleBroadcast = async () => {
    if (!broadcastData.title || !broadcastData.content || !user) return;
    setIsBroadcasting(true);

    try {
      const usersSnap = await getDocs(query(collection(db, "users")));
      const targetUsers = usersSnap.docs
        .map(d => ({uid: d.id, ...d.data()} as UserProfile))
        .filter(u => broadcastData.targetRole === 'all' || u.role === broadcastData.targetRole);

      const batch = writeBatch(db);
      targetUsers.forEach(u => {
        const notifRef = doc(collection(db, "notifications"));
        batch.set(notifRef, {
          userId: u.uid,
          title: broadcastData.title,
          message: broadcastData.content,
          type: "broadcast",
          read: false,
          link: "/inbox?tab=notifications",
          createdAt: serverTimestamp()
        });
      });

      await batch.commit();
      setShowBroadcastModal(false);
      setBroadcastData({ title: "", content: "", targetRole: "all" });
      alert(`System Transmission successful to ${targetUsers.length} nodes.`);
    } catch (error) {
       console.error("Broadcast failed:", error);
    } finally {
       setIsBroadcasting(false);
    }
  };

  return (
    <div className="h-[calc(100vh-160px)] flex flex-col md:flex-row gap-8">
      {/* Thread List Sidebar */}
      <section className="w-full md:w-[380px] flex flex-col luxury-card !p-0 overflow-hidden bg-slate-950/50">
         <div className="p-6 border-b border-white/5 bg-slate-950">
            <div className="flex items-center justify-between mb-6">
               <h2 className="text-xl font-black text-white uppercase tracking-tight">Comms Intel</h2>
               <button 
                 onClick={() => setShowBroadcastModal(true)}
                 className="p-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg hover:bg-indigo-500 hover:text-white transition-all"
                 title="Broadcast Transmission"
               >
                 <Radio className="w-5 h-5" />
               </button>
            </div>
            <div className="space-y-4">
               <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-white transition-colors" />
                  <input 
                    type="text"
                    placeholder="Filter Threads..."
                    value={searchThreads}
                    onChange={(e) => setSearchThreads(e.target.value)}
                    className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-xs outline-none focus:border-white/20 transition-all font-bold"
                  />
               </div>
               <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {['all', 'creator', 'developer', 'brand'].map(role => (
                    <button
                      key={role}
                      onClick={() => setRoleFilter(role as any)}
                      className={`px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${
                        roleFilter === role ? 'bg-indigo-500 border-indigo-400 text-white' : 'bg-white/5 border-white/5 text-slate-500'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
               </div>
            </div>
         </div>

         <div className="flex-1 overflow-y-auto no-scrollbar py-2">
            {filteredThreads.map((t) => {
               const details = (t.participantDetails || {}) as Record<string, any>;
               const otherParticipants = Object.entries(details)
                  .filter(([uid]) => uid !== user?.uid);
               const mainOther = otherParticipants[0]?.[1];

               return (
                  <button
                    key={t.id}
                    onClick={() => setActiveThreadId(t.id)}
                    className={`w-full p-4 flex items-center gap-4 transition-all border-l-2 ${
                      activeThreadId === t.id ? 'bg-white/5 border-l-indigo-500' : 'border-l-transparent hover:bg-white/[0.02]'
                    }`}
                  >
                     <div className="relative">
                        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-white/10 overflow-hidden">
                           <img 
                             src={mainOther?.photoURL || `https://ui-avatars.com/api/?name=${mainOther?.displayName || 'User'}&background=0D0D0D&color=fff`}
                             className="w-full h-full object-cover"
                             alt=""
                           />
                        </div>
                        {mainOther?.isOnline && (
                           <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-slate-950 rounded-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                           </div>
                        )}
                     </div>
                     <div className="flex-1 text-left">
                        <div className="flex justify-between items-center mb-1">
                           <span className="text-xs font-black text-white uppercase tracking-tight">{mainOther?.displayName || 'Anon Resource'}</span>
                           <span className="text-[9px] font-bold text-slate-600 uppercase">{t.lastMessage ? safeFormat(t.lastMessage.createdAt, 'HH:mm') : ''}</span>
                        </div>
                        <p className="text-[10px] text-slate-500 line-clamp-1 italic">{t.lastMessage?.text || 'No history recorded'}</p>
                     </div>
                  </button>
               );
            })}
            {filteredThreads.length === 0 && (
              <div className="py-20 text-center">
                 <Inbox className="w-10 h-10 text-slate-800 mx-auto mb-4" />
                 <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">No Intelligence Threads Match</p>
              </div>
            )}
         </div>
      </section>

      {/* Chat Area */}
      <section className="flex-1 flex flex-col luxury-card !p-0 overflow-hidden bg-slate-950/20 backdrop-blur-3xl">
         {activeThread ? (
            <>
               {/* Chat Header */}
               <div className="p-6 border-b border-white/5 bg-slate-950 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-xl bg-slate-900 border border-white/5 overflow-hidden">
                        <img 
                          src={(Object.values(activeThread.participantDetails || {}) as any[]).filter(d => d.displayName !== profile?.displayName)[0]?.photoURL || `https://ui-avatars.com/api/?name=${(Object.values(activeThread.participantDetails || {}) as any[]).filter(d => d.displayName !== profile?.displayName)[0]?.displayName || 'Chat'}&background=0D0D0D&color=fff`}
                          className="w-full h-full object-cover"
                          alt=""
                        />
                     </div>
                     <div>
                        <h3 className="text-sm font-black text-white uppercase tracking-tight">
                           {(Object.values(activeThread.participantDetails || {}) as any[]).filter(d => d.displayName !== profile?.displayName)[0]?.displayName}
                        </h3>
                        <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">
                           {(Object.values(activeThread.participantDetails || {}) as any[]).filter(d => d.displayName !== profile?.displayName)[0]?.role} • Secure Channel
                        </span>
                     </div>
                  </div>
                  <div className="flex items-center gap-2">
                     <button className="p-2.5 bg-white/5 hover:bg-white text-slate-400 hover:text-black rounded-lg transition-all">
                        <ShieldCheck className="w-4 h-4" />
                     </button>
                     <button className="p-2.5 bg-white/5 hover:bg-white text-slate-400 hover:text-black rounded-lg transition-all">
                        <MoreVertical className="w-4 h-4" />
                     </button>
                  </div>
               </div>

               {/* Messages List */}
               <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                  {messages.map((m, i) => {
                     const isMe = m.senderId === user?.uid;
                     return (
                        <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                           <div className={`max-w-[70%] p-4 rounded-2xl relative group ${
                              isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-900 border border-white/5 text-slate-200 rounded-tl-none'
                           }`}>
                              <p className="text-sm font-medium leading-relaxed">{m.text}</p>
                              <div className="flex items-center justify-between mt-2 gap-4">
                                <span className={`text-[8px] font-bold block opacity-40 uppercase tracking-widest ${isMe ? 'text-right' : 'text-left'}`}>
                                  {safeFormat(m.createdAt, 'HH:mm')} • Verified
                                </span>
                                <button 
                                  onClick={() => deleteMessage(m.id)}
                                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 rounded transition-all text-white/40 hover:text-white"
                                  title="Purge"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                           </div>
                        </div>
                     );
                  })}
                  <div ref={messagesEndRef} />
               </div>

               {/* Input Area */}
               <div className="p-6 bg-slate-950/80 border-t border-white/5">
                  <div className="relative flex items-center gap-4">
                     <input 
                       type="text"
                       placeholder="Enter system protocol transmission..."
                       value={newMessage}
                       onChange={(e) => setNewMessage(e.target.value)}
                       onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                       className="flex-1 bg-white/5 border border-white/5 rounded-2xl py-4 px-6 text-sm text-white placeholder:text-slate-600 outline-none focus:border-indigo-500/50 transition-all font-medium"
                     />
                     <button 
                        onClick={sendMessage}
                        className="p-4 bg-indigo-500 hover:bg-indigo-400 text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all active:scale-95"
                     >
                        <Send className="w-5 h-5" />
                     </button>
                  </div>
               </div>
            </>
         ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-20 text-center">
               <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center mb-8 border border-white/5 animate-slow-spin">
                  <MessageSquare className="w-10 h-10 text-white/20" />
               </div>
               <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-4">No Channel Locked</h3>
               <p className="max-w-xs text-xs font-black text-slate-700 uppercase tracking-widest leading-loose">
                  Select an intelligence node from the Intel Feed <br /> to initiate secure communication.
               </p>
            </div>
         )}
      </section>

      {/* Broadcast Modal */}
      <AnimatePresence>
         {showBroadcastModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-2xl">
               <motion.div 
                 initial={{ opacity: 0, scale: 0.9, y: 20 }}
                 animate={{ opacity: 1, scale: 1, y: 0 }}
                 exit={{ opacity: 0, scale: 0.9, y: 20 }}
                 className="w-full max-w-xl bg-slate-950 border border-white/10 rounded-[2.5rem] p-10 overflow-hidden relative shadow-[0_0_100px_rgba(79,70,229,0.2)]"
               >
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
                  
                  <div className="flex items-center gap-4 mb-10">
                     <div className="p-3 bg-indigo-500/10 rounded-xl">
                        <Radio className="w-6 h-6 text-indigo-400" />
                     </div>
                     <div>
                        <h2 className="text-2xl font-black text-white uppercase tracking-tighter">System Broadcast</h2>
                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Encryption Level: Global Intel</p>
                     </div>
                  </div>

                  <div className="space-y-6">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">Transmission Target</label>
                        <div className="flex flex-wrap gap-2">
                           {['all', 'creator', 'developer', 'freelancer', 'brand'].map(role => (
                              <button
                                 key={role}
                                 onClick={() => setBroadcastData(prev => ({ ...prev, targetRole: role as any }))}
                                 className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${
                                    broadcastData.targetRole === role ? 'bg-indigo-500 border-indigo-400 text-white' : 'bg-white/5 border-white/5 text-slate-600 hover:text-white'
                                 }`}
                              >
                                 {role}
                              </button>
                           ))}
                        </div>
                     </div>

                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">Intel Header</label>
                        <input 
                           type="text"
                           placeholder="Enter directive title..."
                           value={broadcastData.title}
                           onChange={(e) => setBroadcastData(prev => ({ ...prev, title: e.target.value }))}
                           className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-4 px-6 text-sm text-white outline-none focus:border-indigo-500/50 transition-all font-bold uppercase tracking-tight"
                        />
                     </div>

                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">Operational Data</label>
                        <textarea 
                           placeholder="Enter detailed system directive..."
                           value={broadcastData.content}
                           onChange={(e) => setBroadcastData(prev => ({ ...prev, content: e.target.value }))}
                           className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-4 px-6 text-sm text-slate-200 min-h-[150px] outline-none focus:border-indigo-500/50 transition-all font-medium"
                        />
                     </div>

                     <div className="flex gap-4 mt-10">
                        <button 
                           onClick={() => setShowBroadcastModal(false)}
                           className="flex-1 py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 transition-all"
                        >
                           Abort
                        </button>
                        <button 
                           onClick={handleBroadcast}
                           disabled={isBroadcasting}
                           className="flex-[2] py-4 bg-indigo-500 hover:bg-indigo-400 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-indigo-500/20 active:scale-95 transition-all disabled:opacity-50"
                        >
                           {isBroadcasting ? 'Encrypting...' : 'Initiate Transmission'}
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
