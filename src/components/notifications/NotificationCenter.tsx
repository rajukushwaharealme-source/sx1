import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import { Bell, X, CheckCircle, MessageSquare, AlertCircle, TrendingUp, CreditCard, Radio, Trash2 } from "lucide-react";
import { collection, query, where, orderBy, onSnapshot, doc, updateDoc, deleteDoc, Timestamp } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { AppNotification, NotificationType } from "../../types";
import { safeFormat } from "../../lib/utils";

const NotificationIcon = ({ type }: { type: NotificationType }) => {
  switch (type) {
    case "new_request": return <TrendingUp className="w-4 h-4 text-emerald-400" />;
    case "message": return <MessageSquare className="w-4 h-4 text-indigo-400" />;
    case "approval": return <CheckCircle className="w-4 h-4 text-emerald-500" />;
    case "project_update": return <AlertCircle className="w-4 h-4 text-amber-400" />;
    case "payment_update": return <CreditCard className="w-4 h-4 text-purple-400" />;
    case "broadcast": return <Radio className="w-4 h-4 text-rose-400" />;
    default: return <Bell className="w-4 h-4 text-slate-400" />;
  }
};

export default function NotificationCenter() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "notifications"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppNotification));
      // Client-side sort to avoid index requirement for now
      const sorted = data.sort((a, b) => {
        const timeA = (a.createdAt as any) instanceof Timestamp ? (a.createdAt as any).toMillis() : 0;
        const timeB = (b.createdAt as any) instanceof Timestamp ? (b.createdAt as any).toMillis() : 0;
        return timeB - timeA;
      });
      setNotifications(sorted);
    });

    return unsubscribe;
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, "notifications", id), { read: true });
    } catch (error) {
       console.error("Error marking notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    const unread = notifications.filter(n => !n.read);
    const promises = unread.map(n => updateDoc(doc(db, "notifications", n.id), { read: true }));
    try {
      await Promise.all(promises);
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await deleteDoc(doc(db, "notifications", id));
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-white/40 hover:text-white transition-all group"
      >
        <Bell className={`w-5 h-5 ${unreadCount > 0 ? "animate-pulse text-indigo-400" : ""}`} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center rounded-full border-2 border-slate-950">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-4 w-80 sm:w-96 glassmatic rounded-3xl border border-white/5 shadow-2xl overflow-hidden z-50"
          >
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white">Direct Intelligence</h3>
              <div className="flex items-center gap-4">
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    className="text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:text-white transition-colors"
                  >
                    Clear All
                  </button>
                )}
                <button onClick={() => setIsOpen(false)}>
                  <X className="w-4 h-4 text-slate-500 hover:text-white transition-colors" />
                </button>
              </div>
            </div>

            <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="p-10 text-center">
                  <Bell className="w-10 h-10 text-slate-800 mx-auto mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest text-slate-600">No active signals</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {notifications.map((n) => (
                    <div 
                      key={n.id} 
                      onClick={() => {
                        markAsRead(n.id);
                        if (n.link) navigate(n.link);
                      }}
                      className={`p-5 group relative cursor-pointer transition-all hover:bg-white/[0.02] ${!n.read ? "bg-indigo-500/5" : ""}`}
                    >
                      <div className="flex gap-4">
                        <div className={`mt-1 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                          !n.read ? "bg-indigo-600/20 border-indigo-500/30" : "bg-white/5 border-white/5"
                        }`}>
                          <NotificationIcon type={n.type} />
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className={`text-sm font-bold tracking-tight ${!n.read ? "text-white" : "text-slate-400"}`}>
                              {n.title}
                            </h4>
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-600 shrink-0">
                              {safeFormat(n.createdAt, "HH:mm") || "Just now"}
                            </span>
                          </div>
                          <p className={`text-xs leading-relaxed ${!n.read ? "text-slate-300" : "text-slate-500"}`}>
                            {n.message}
                          </p>
                          <div className="flex items-center gap-4 mt-3">
                            {!n.read && (
                              <button 
                                onClick={() => markAsRead(n.id)}
                                className="text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:text-white transition-colors"
                              >
                                Mark Ready
                              </button>
                            )}
                            <button 
                              onClick={() => deleteNotification(n.id)}
                              className="text-[10px] font-black uppercase tracking-widest text-slate-700 hover:text-rose-500 transition-colors flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" /> Dismiss
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-4 bg-slate-950/40 border-t border-white/5 text-center">
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-700 italic">Secure Synchronized Protocol</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
