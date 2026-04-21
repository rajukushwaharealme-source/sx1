import { useState, useEffect } from "react";
import { 
  Inbox, MessageSquare, Send, Mail, User, 
  Clock, CheckCircle, XCircle, Filter, 
  Search, Shield, Crown, RefreshCw,
  ExternalLink, ArrowRight, ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  collection, query, where, onSnapshot, 
  orderBy, deleteDoc, doc, updateDoc,
  serverTimestamp, addDoc, getDocs, limit
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import { safeFormat } from "../../lib/utils";
import { useAuth } from "../../contexts/AuthContext";

interface Lead {
  id: string;
  email: string;
  message: string;
  userId: string;
  type: string;
  status: 'new' | 'contacted' | 'resolved' | 'archived';
  source: string;
  createdAt: any;
  adminNotes?: string;
}

export default function AdminLeadsPage() {
  const { user: adminUser } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeLead, setActiveLead] = useState<Lead | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const q = query(
      collection(db, "leads"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLeads(snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as Lead)));
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const handleStatusChange = async (leadId: string, status: Lead['status']) => {
    try {
      await updateDoc(doc(db, "leads", leadId), { status });
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleReply = async () => {
    if (!activeLead || !replyText.trim()) return;
    setIsSending(true);
    try {
      // If user is registered, start/join a chat thread
      if (activeLead.userId && activeLead.userId !== "anonymous") {
        // Find existing thread or create new
        const threadsRef = collection(db, "chatThreads");
        const q = query(
          threadsRef,
          where("participants", "array-contains", activeLead.userId)
        );
        const threadSnap = await getDocs(q);
        let threadId = "";
        
        const existingThread = threadSnap.docs.find(d => d.data().participants.includes(adminUser?.uid));
        
        if (existingThread) {
          threadId = existingThread.id;
        } else {
          const newThread = await addDoc(threadsRef, {
            participants: [adminUser?.uid, activeLead.userId],
            participantNames: {
              [adminUser?.uid || '']: "Admin Support",
              [activeLead.userId]: activeLead.email
            },
            type: "support",
            createdAt: serverTimestamp(),
            lastMessage: replyText,
            lastMessageAt: serverTimestamp()
          });
          threadId = newThread.id;
        }

        // Add message
        await addDoc(collection(db, "chatMessages"), {
          threadId,
          senderId: adminUser?.uid,
          text: replyText,
          createdAt: serverTimestamp(),
          read: false
        });

        // Also update thread last message
        await updateDoc(doc(db, "chatThreads", threadId), {
          lastMessage: replyText,
          lastMessageAt: serverTimestamp()
        });

        // Mark lead as contacted
        await updateDoc(doc(db, "leads", activeLead.id), { 
          status: 'contacted',
          adminNotes: `Replied via chat on ${new Date().toLocaleString()}`
        });

      } else {
        // Anonymous user - simulated email reply
        await updateDoc(doc(db, "leads", activeLead.id), { 
          status: 'contacted',
          adminNotes: `Email simulation: Sent to ${activeLead.email} at ${new Date().toLocaleString()}\nContent: ${replyText}`
        });
      }

      setReplyText("");
      // Success feedback would go here
    } catch (error) {
      console.error("Error sending reply:", error);
    } finally {
      setIsSending(false);
    }
  };

  const filteredLeads = leads.filter(l => 
    l.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Inbound Requests</h1>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-2">{leads.filter(l => l.status === 'new').length} Pending Transmissions</p>
        </div>
        <div className="flex gap-4">
           <div className="relative group min-w-[300px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-indigo-400 transition-colors" />
              <input 
                type="text" 
                placeholder="Lookup by email or content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="premium-input !pl-12 uppercase tracking-widest text-[10px] font-black"
              />
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         {/* Leads List */}
         <div className="lg:col-span-5 space-y-4 max-h-[700px] overflow-y-auto no-scrollbar pr-2">
            <AnimatePresence mode="popLayout">
               {filteredLeads.map((lead) => (
                 <motion.div 
                   key={lead.id}
                   layout
                   initial={{ opacity: 0, x: -20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: 20 }}
                   onClick={() => setActiveLead(lead)}
                   className={`luxury-card p-6 cursor-pointer transition-all border-l-4 ${
                     activeLead?.id === lead.id ? 'bg-indigo-500/5 border-l-indigo-500 ring-1 ring-indigo-500/20' : 
                     lead.status === 'new' ? 'border-l-amber-500' : 'border-l-slate-800'
                   }`}
                 >
                    <div className="flex justify-between items-start mb-4">
                       <span className={`text-[8px] font-black uppercase tracking-[0.2em] px-2 py-1 rounded ${
                         lead.status === 'new' ? 'bg-amber-500/10 text-amber-500' : 
                         lead.status === 'contacted' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-slate-800 text-slate-500'
                       }`}>
                          {lead.status}
                       </span>
                       <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">
                          {safeFormat(lead.createdAt, 'MMM d, HH:mm')}
                       </span>
                    </div>
                    <h3 className="text-sm font-black text-white uppercase tracking-tight mb-2 truncate">{lead.email}</h3>
                    <p className="text-[11px] text-slate-500 line-clamp-2 italic font-medium leading-relaxed">"{lead.message}"</p>
                    <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                       <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">{lead.source}</span>
                       {lead.userId !== 'anonymous' && (
                         <div className="flex items-center gap-1 text-emerald-500">
                            <Shield className="w-3 h-3" />
                            <span className="text-[8px] font-black uppercase">Registered User</span>
                         </div>
                       )}
                    </div>
                 </motion.div>
               ))}
            </AnimatePresence>

            {filteredLeads.length === 0 && (
               <div className="luxury-card py-20 text-center opacity-40">
                  <Inbox className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest">Zero Pending Data</p>
               </div>
            )}
         </div>

         {/* Lead Detail / Interaction Pane */}
         <div className="lg:col-span-7">
            {activeLead ? (
              <motion.div 
                key={activeLead.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="luxury-card !p-10 space-y-8 h-full flex flex-col"
              >
                 <div className="flex justify-between items-start border-b border-white/5 pb-8">
                    <div>
                       <div className="flex items-center gap-3 mb-2">
                          <div className="p-2 bg-indigo-500/10 rounded-lg">
                             <User className="w-5 h-5 text-indigo-400" />
                          </div>
                          <h2 className="text-2xl font-black text-white uppercase tracking-tighter italic">{activeLead.email}</h2>
                       </div>
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-12 flex items-center gap-2">
                          Source: {activeLead.source} | Origin: {activeLead.userId === 'anonymous' ? 'External Node' : 'System ID: ' + (activeLead.userId || '').slice(0, 8)}
                       </p>
                    </div>
                    <div className="flex gap-2">
                       <button 
                         onClick={() => handleStatusChange(activeLead.id, 'resolved')}
                         className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl hover:bg-emerald-500 hover:text-white transition-all shadow-xl shadow-emerald-500/10"
                         title="Mark Resolved"
                       >
                          <CheckCircle className="w-5 h-5" />
                       </button>
                       <button 
                         onClick={() => handleStatusChange(activeLead.id, 'archived')}
                         className="p-3 bg-slate-800 text-slate-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all"
                         title="Archive Lead"
                       >
                          <XCircle className="w-5 h-5" />
                       </button>
                    </div>
                 </div>

                 <div className="flex-1 space-y-8 overflow-y-auto no-scrollbar pr-2">
                    <div className="bg-white/5 border border-white/10 p-8 rounded-3xl relative">
                       <MessageSquare className="absolute right-8 top-8 w-6 h-6 text-indigo-500 opacity-20" />
                       <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">Inbound Message:</p>
                       <p className="text-lg text-white font-medium italic leading-relaxed">
                          "{activeLead.message}"
                       </p>
                    </div>

                    {activeLead.adminNotes && (
                      <div className="bg-amber-500/5 border border-amber-500/10 p-6 rounded-2xl">
                         <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-2">Internal Protocol History:</p>
                         <p className="text-xs text-amber-500/80 font-mono whitespace-pre-wrap">{activeLead.adminNotes}</p>
                      </div>
                    )}
                 </div>

                 <div className="pt-8 border-t border-white/5">
                    <div className="relative group">
                       <textarea 
                         value={replyText}
                         onChange={(e) => setReplyText(e.target.value)}
                         placeholder={activeLead.userId === 'anonymous' ? "Enter internal note or simulated email content..." : "Draft response to registered user chat thread..."}
                         className="w-full bg-slate-900 border border-white/5 rounded-2xl p-6 text-sm italic font-medium outline-none focus:border-indigo-500/50 min-h-[120px] transition-all resize-none"
                       />
                       <div className="absolute bottom-4 right-4 flex gap-3">
                          <button 
                            onClick={handleReply}
                            disabled={isSending || !replyText.trim()}
                            className="bg-indigo-500 hover:bg-indigo-400 disabled:opacity-30 text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-500/20 active:scale-95 transition-all flex items-center gap-3"
                          >
                             {isSending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                             {activeLead.userId === 'anonymous' ? 'Log Interaction' : 'Initialize Outreach'}
                          </button>
                       </div>
                    </div>
                    {activeLead.userId !== 'anonymous' && (
                       <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mt-4 flex items-center gap-2">
                          <ShieldCheck className="w-3 h-3" />
                          Reply will initialize an encrypted chat thread in the talent's communication module.
                       </p>
                    )}
                 </div>
              </motion.div>
            ) : (
              <div className="luxury-card h-full flex flex-col items-center justify-center text-center p-20 opacity-20 grayscale">
                 <div className="w-24 h-24 rounded-[3rem] bg-white/5 border border-white/10 flex items-center justify-center mb-8 rotate-12">
                    <Inbox className="w-10 h-10 text-white" />
                 </div>
                 <h2 className="text-xl font-black text-white uppercase tracking-tighter mb-2">Select Pipeline Node</h2>
                 <p className="text-[10px] font-black uppercase tracking-widest">Awaiting interaction sequence</p>
              </div>
            )}
         </div>
      </div>
    </div>
  );
}
