import { useState, useEffect, useRef, FormEvent, useMemo } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  serverTimestamp,
  Timestamp,
  deleteDoc
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { ChatThread, ChatMessage, AppNotification, NotificationType } from "../types";
import { 
  Send, 
  Paperclip, 
  MoreVertical, 
  Search, 
  ShieldCheck, 
  Crown, 
  CheckCheck,
  Zap,
  Clock,
  Check,
  X,
  DollarSign,
  MessageSquare,
  Bell,
  Trash2,
  TrendingUp,
  CreditCard,
  Radio,
  Inbox
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { safeFormat } from "../lib/utils";

const NotificationIcon = ({ type }: { type: NotificationType }) => {
  switch (type) {
    case "new_request": return <TrendingUp className="w-5 h-5 text-emerald-400" />;
    case "message": return <MessageSquare className="w-5 h-5 text-indigo-400" />;
    case "approval": return <CheckCircle className="w-5 h-5 text-emerald-500" />;
    case "project_update": return <AlertCircle className="w-5 h-5 text-amber-400" />;
    case "payment_update": return <CreditCard className="w-5 h-5 text-purple-400" />;
    case "broadcast": return <Radio className="w-5 h-5 text-rose-400" />;
    default: return <Bell className="w-5 h-5 text-slate-400" />;
  }
};

// Internal icons since we might not have them all imported from types
const CheckCircle = ({ className }: { className?: string }) => <Check className={className} />;
const AlertCircle = ({ className }: { className?: string }) => <X className={className} />;

export default function InboxPage() {
  const { user, profile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState<'messages' | 'notifications'>('messages');
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThread, setActiveThread] = useState<ChatThread | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [offerData, setOfferData] = useState({ budget: 0, timeline: "", description: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Unread counts
  const unreadThreadsCount = useMemo(() => 
    threads.filter(t => t.lastMessage && t.lastMessage.senderId !== user?.uid && !threads.find(th => th.id === t.id)?.lastMessage?.readBy?.includes(user?.uid || "")).length,
  [threads, user?.uid]);
  
  const unreadNotificationsCount = useMemo(() => 
    notifications.filter(n => !n.read).length,
  [notifications]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get("tab");
    if (tab === "notifications") setActiveTab("notifications");
    
    const threadId = params.get("thread");
    if (threadId && threads.length > 0) {
      const thread = threads.find(t => t.id === threadId);
      if (thread) {
          setActiveThread(thread);
          setActiveTab("messages");
      }
    }
  }, [location.search, threads.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Threads Listener
  useEffect(() => {
    if (!user || !profile) return;
    let q = profile.role === 'admin' 
      ? query(collection(db, "chatThreads"))
      : query(collection(db, "chatThreads"), where("participants", "array-contains", user.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatThread));
      setThreads(data.sort((a, b) => {
        const timeA = (a.updatedAt as any)?.toMillis?.() || 0;
        const timeB = (b.updatedAt as any)?.toMillis?.() || 0;
        return timeB - timeA;
      }));
    });
    return unsubscribe;
  }, [user, profile]);

  // Notifications Listener
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "notifications"), where("userId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppNotification));
      setNotifications(data.sort((a, b) => {
        const timeA = (a.createdAt as any)?.toMillis?.() || 0;
        const timeB = (b.createdAt as any)?.toMillis?.() || 0;
        return timeB - timeA;
      }));
    });
    return unsubscribe;
  }, [user]);

  // Messages Listener
  useEffect(() => {
    if (!activeThread) return;
    const q = query(collection(db, "chatMessages"), where("threadId", "==", activeThread.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage));
      const sorted = data.sort((a, b) => {
        const timeA = (a.createdAt as any)?.toMillis?.() || 0;
        const timeB = (b.createdAt as any)?.toMillis?.() || 0;
        return timeA - timeB;
      });
      setMessages(sorted);
      
      data.forEach(msg => {
        if (msg.senderId !== user?.uid && !msg.readBy.includes(user?.uid || "")) {
           updateDoc(doc(db, "chatMessages", msg.id), { readBy: [...msg.readBy, user?.uid] });
        }
      });
    });
    return unsubscribe;
  }, [activeThread, user]);

  const sendMessage = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!newMessage.trim() || !activeThread || !user) return;

    const msgData = {
      threadId: activeThread.id,
      senderId: user.uid,
      text: newMessage,
      type: "text",
      readBy: [user.uid],
      createdAt: serverTimestamp()
    };

    setNewMessage("");
    await addDoc(collection(db, "chatMessages"), msgData);
    
    const partnerId = activeThread.participants.find(p => p !== user.uid);
    if (partnerId) {
      await addDoc(collection(db, "notifications"), {
        userId: partnerId,
        title: `New message from ${profile?.displayName || "User"}`,
        message: newMessage,
        type: "message",
        read: false,
        link: `/inbox?thread=${activeThread.id}`,
        createdAt: serverTimestamp()
      });
    }

    await updateDoc(doc(db, "chatThreads", activeThread.id), {
      lastMessage: { text: newMessage, senderId: user.uid, createdAt: new Date().toISOString() },
      updatedAt: serverTimestamp()
    });
  };

  const markNotificationAsRead = async (id: string) => {
    await updateDoc(doc(db, "notifications", id), { read: true });
  };

  const deleteNotification = async (id: string) => {
    await deleteDoc(doc(db, "notifications", id));
  };

  const getPartner = (thread: ChatThread) => {
    if (!user) return null;
    const partnerId = thread.participants.find(p => p !== user.uid);
    return thread.participantDetails?.[partnerId || ""];
  };

  const filteredThreads = threads.filter(t => {
    const partner = getPartner(t);
    return partner?.displayName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="pt-24 h-screen bg-slate-950 flex overflow-hidden">
      {/* Universal Sidebar */}
      <div className="w-96 border-r border-white/5 flex flex-col bg-slate-950/50 backdrop-blur-xl">
        <div className="p-8 border-b border-white/5">
          <div className="flex items-center justify-between mb-8">
             <h2 className="text-2xl font-black text-white uppercase tracking-tight italic">Inbox</h2>
             <div className="flex gap-2">
                <button 
                  onClick={() => setActiveTab('messages')}
                  className={`p-2.5 rounded-xl border transition-all relative ${activeTab === 'messages' ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' : 'bg-white/5 border-white/5 text-slate-500'}`}
                >
                  <MessageSquare className="w-5 h-5" />
                  {unreadThreadsCount > 0 && <div className="absolute -top-1 -right-1 w-3 h-3 bg-indigo-500 rounded-full border-2 border-slate-950" />}
                </button>
                <button 
                  onClick={() => setActiveTab('notifications')}
                  className={`p-2.5 rounded-xl border transition-all relative ${activeTab === 'notifications' ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' : 'bg-white/5 border-white/5 text-slate-500'}`}
                >
                  <Bell className="w-5 h-5" />
                  {unreadNotificationsCount > 0 && <div className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 rounded-full border-2 border-slate-950" />}
                </button>
             </div>
          </div>
          <div className="relative group">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-white transition-colors" />
             <input 
               type="text" 
               placeholder={activeTab === 'messages' ? "Search conversations..." : "Search notifications..."}
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full bg-black/40 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-xs font-bold uppercase tracking-widest text-white outline-none focus:border-white/20 transition-all"
             />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
           {activeTab === 'messages' ? (
             filteredThreads.map(thread => {
               const partner = getPartner(thread);
               const isActive = activeThread?.id === thread.id;
               return (
                 <button
                   key={thread.id}
                   onClick={() => setActiveThread(thread)}
                   className={`w-full p-4 rounded-3xl flex items-center gap-4 transition-all group ${
                     isActive ? 'bg-white text-slate-950 shadow-2xl' : 'hover:bg-white/5'
                   }`}
                 >
                   <div className="relative">
                      <img 
                        src={partner?.photoURL || `https://ui-avatars.com/api/?name=${partner?.displayName}&background=0D0D0D&color=fff`} 
                        className="w-12 h-12 rounded-2xl object-cover"
                        alt=""
                        referrerPolicy="no-referrer"
                      />
                      {partner?.isOnline && (
                         <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-slate-950 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                      )}
                   </div>
                   <div className="flex-1 text-left overflow-hidden">
                      <div className="flex justify-between items-center mb-1">
                         <h3 className={`text-sm font-black uppercase tracking-tight truncate ${isActive ? 'text-slate-950' : 'text-white'}`}>
                            {partner?.displayName}
                         </h3>
                         <span className={`text-[9px] font-bold ${isActive ? 'text-slate-500' : 'text-slate-600'}`}>
                            {safeFormat(thread.updatedAt, 'HH:mm')}
                         </span>
                      </div>
                      <p className={`text-[11px] truncate font-medium ${isActive ? 'text-slate-600' : 'text-slate-400'}`}>
                         {thread.lastMessage?.text || "Communication initialized"}
                      </p>
                   </div>
                 </button>
               );
             })
           ) : (
             notifications.map(n => (
                <div 
                  key={n.id}
                  className={`w-full p-5 rounded-3xl border transition-all ${!n.read ? 'bg-indigo-500/5 border-indigo-500/20' : 'bg-transparent border-white/5 opacity-60'}`}
                >
                   <div className="flex gap-4">
                      <div className="p-2 bg-white/5 rounded-xl shrink-0">
                         <NotificationIcon type={n.type} />
                      </div>
                      <div className="flex-1 overflow-hidden">
                         <div className="flex justify-between items-start mb-1">
                            <h4 className="text-[11px] font-black uppercase tracking-widest text-white truncate">{n.title}</h4>
                            <span className="text-[8px] font-bold text-slate-600">{safeFormat(n.createdAt, 'HH:mm')}</span>
                         </div>
                         <p className="text-[10px] text-slate-500 leading-relaxed line-clamp-2">{n.message}</p>
                         <div className="flex gap-3 mt-4">
                            {!n.read && (
                               <button 
                                 onClick={() => markNotificationAsRead(n.id)}
                                 className="text-[8px] font-black uppercase tracking-[0.2em] text-indigo-400 hover:text-white transition-colors"
                               >
                                 Mark Read
                               </button>
                            )}
                            <button 
                              onClick={() => deleteNotification(n.id)}
                              className="text-[8px] font-black uppercase tracking-[0.2em] text-rose-500/50 hover:text-rose-500 transition-colors"
                            >
                              Dismiss
                            </button>
                         </div>
                      </div>
                   </div>
                </div>
             ))
           )}
           
           {(activeTab === 'messages' ? filteredThreads : notifications).length === 0 && (
             <div className="text-center py-20">
                <Inbox className="w-10 h-10 text-slate-800 mx-auto mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-700">Inbox Empty</p>
             </div>
           )}
        </div>
      </div>

      {/* Detail Area */}
      <div className="flex-1 flex flex-col relative bg-black/20">
        {activeTab === 'messages' ? (
          activeThread ? (
            <>
              {/* Header */}
              <div className="h-24 border-b border-white/5 px-10 flex items-center justify-between bg-slate-950/30 backdrop-blur-md">
                 <div className="flex items-center gap-6">
                    <img 
                      src={getPartner(activeThread)?.photoURL || `https://ui-avatars.com/api/?name=${getPartner(activeThread)?.displayName}&background=0D0D0D&color=fff`} 
                      className="w-12 h-12 rounded-2xl object-cover"
                      alt=""
                      referrerPolicy="no-referrer"
                    />
                    <div>
                       <h2 className="text-xl font-black text-white uppercase tracking-tighter leading-none mb-1 italic">
                          {getPartner(activeThread)?.displayName}
                       </h2>
                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                          {getPartner(activeThread)?.role} • {getPartner(activeThread)?.isOnline ? 'Online' : 'Operational'}
                       </p>
                    </div>
                 </div>
              </div>

              {/* Messages View */}
              <div className="flex-1 overflow-y-auto p-10 space-y-8 custom-scrollbar">
                {messages.map((msg) => {
                  const isMe = msg.senderId === user?.uid;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] p-6 rounded-[2rem] text-sm font-medium leading-relaxed ${
                        isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-900 text-white rounded-tl-none border border-white/5'
                      }`}>
                         {msg.text}
                         <div className={`mt-2 flex items-center gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <span className="text-[8px] font-black uppercase text-white/30">{safeFormat(msg.createdAt, 'HH:mm')}</span>
                            {isMe && (msg.readBy.length > 1 ? <CheckCheck className="w-3 h-3" /> : <Check className="w-3 h-3" />)}
                         </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-8 bg-slate-950/50 backdrop-blur-xl border-t border-white/5">
                 <form onSubmit={sendMessage} className="flex items-center gap-4 max-w-5xl mx-auto">
                    <input 
                       type="text" 
                       placeholder="Deploy a response..."
                       value={newMessage}
                       onChange={(e) => setNewMessage(e.target.value)}
                       className="flex-1 bg-black/60 border border-white/10 hover:border-white/20 focus:border-indigo-500/50 rounded-[2rem] py-5 px-8 text-sm text-white outline-none transition-all"
                    />
                    <button type="submit" className="p-5 bg-white text-slate-950 rounded-full hover:scale-110 active:scale-95 transition-all">
                       <Send className="w-6 h-6" />
                    </button>
                 </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-20 text-center">
               <MessageSquare className="w-16 h-16 text-slate-800 mb-8" />
               <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter mb-4">Select Protocol</h2>
               <p className="micro-label max-w-sm">Choose a conversation to initialize encrypted synchronization.</p>
            </div>
          )
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-20 text-center">
             <Bell className="w-16 h-16 text-slate-800 mb-8" />
             <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter mb-4">System Alerts</h2>
             <p className="micro-label max-w-sm">Review tactical notifications and operational updates in the side panel.</p>
          </div>
        )}
      </div>
    </div>
  );
}
