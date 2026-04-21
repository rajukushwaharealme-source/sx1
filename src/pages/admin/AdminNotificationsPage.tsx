import { useState, useEffect } from "react";
import { 
  Bell, BellOff, Search, Filter, 
  Trash2, Eye, CheckCircle, Clock,
  AlertTriangle, Info, MessageSquare,
  Zap, ArrowRight, ShieldAlert, Inbox
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, query, orderBy, onSnapshot, doc, deleteDoc, updateDoc, limit } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { AppNotification } from "../../types";
import { format } from "date-fns";

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");

  useEffect(() => {
    const q = query(collection(db, "notifications"), orderBy("createdAt", "desc"), limit(100));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as AppNotification)));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  const handleDelete = async (id: string) => {
    await deleteDoc(doc(db, "notifications", id));
  };

  const toggleRead = async (id: string, current: boolean) => {
    await updateDoc(doc(db, "notifications", id), { read: !current });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'broadcast': return <Zap className="w-4 h-4 text-purple-400" />;
      case 'message': return <MessageSquare className="w-4 h-4 text-indigo-400" />;
      case 'approval': return <CheckCircle className="w-4 h-4 text-emerald-400" />;
      case 'verification_update': return <ShieldAlert className="w-4 h-4 text-amber-500" />;
      default: return <Bell className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-10 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
           <div className="flex items-center gap-3 mb-2">
              <Bell className="w-5 h-5 text-indigo-500" />
              <h2 className="text-sm font-black uppercase tracking-[0.3em] text-white/40">Signal Center</h2>
           </div>
           <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Notification Registry</h1>
        </div>
        <div className="flex bg-slate-900/50 p-1 rounded-xl border border-white/5">
           {['all', 'unread', 'read'].map(f => (
             <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={`px-6 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                   filter === f ? 'bg-white text-black shadow-lg shadow-white/10' : 'text-slate-500 hover:text-white'
                }`}
             >
                {f}
             </button>
           ))}
        </div>
      </div>

      <section className="space-y-4">
         {filteredNotifications.map((n) => (
           <motion.div 
              key={n.id}
              layout
              className={`p-6 rounded-[2rem] border transition-all flex items-center justify-between group ${
                 n.read ? 'bg-slate-950/30 border-white/5 opacity-60' : 'bg-slate-950 border-white/10 shadow-2xl'
              }`}
           >
              <div className="flex items-center gap-6 flex-1 min-w-0">
                 <div className={`p-4 rounded-2xl shrink-0 ${
                   n.read ? 'bg-white/5 text-slate-600' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                 }`}>
                    {getIcon(n.type)}
                 </div>
                 <div className="min-w-0 pr-8">
                    <div className="flex items-center gap-3 mb-1">
                       <h3 className={`text-base font-black uppercase tracking-tight truncate ${n.read ? 'text-slate-400' : 'text-white'}`}>{n.title}</h3>
                       {!n.read && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(79,70,229,1)]" />}
                    </div>
                    <p className={`text-xs font-medium line-clamp-2 ${n.read ? 'text-slate-600' : 'text-slate-400 italic'}`}>{n.message}</p>
                    <div className="flex items-center gap-3 mt-3">
                       <span className="text-[9px] font-black uppercase tracking-widest text-slate-700">{n.type} Signal</span>
                       <div className="w-1 h-1 rounded-full bg-white/5" />
                       <span className="text-[9px] font-black uppercase tracking-widest text-slate-700">Recipient ID: {(n.userId || '').slice(0, 8)}</span>
                    </div>
                 </div>
              </div>

              <div className="flex items-center gap-2">
                 <button 
                   onClick={() => toggleRead(n.id, n.read)}
                   className="p-3 bg-white/5 hover:bg-white text-slate-500 hover:text-black rounded-xl transition-all"
                   title={n.read ? "Mark Unread" : "Mark Read"}
                 >
                    {n.read ? <BellOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                 </button>
                 <button 
                   onClick={() => handleDelete(n.id)}
                   className="p-3 bg-white/5 hover:bg-rose-500 text-slate-500 hover:text-white rounded-xl transition-all"
                   title="Purge Signal"
                 >
                    <Trash2 className="w-4 h-4" />
                 </button>
              </div>
           </motion.div>
         ))}

         {filteredNotifications.length === 0 && (
            <div className="py-32 text-center luxury-card border-dashed">
               <Inbox className="w-16 h-16 text-slate-800 mx-auto mb-6 opacity-20" />
               <p className="text-xs font-black text-slate-700 uppercase tracking-widest">Signal registry is empty. No telemetry recorded.</p>
            </div>
         )}
      </section>
    </div>
  );
}
