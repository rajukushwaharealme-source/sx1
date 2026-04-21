import { useState, useEffect } from "react";
import { 
  Inbox, Search, Filter, MoreVertical, 
  Target, Zap, CheckCircle, Clock, 
  DollarSign, MessageSquare, UserCheck, 
  ChevronRight, AlertCircle, FileText, ArrowRight,
  TrendingUp, Archive, XCircle, Trash2,
  Mail, Phone, Building, ExternalLink,
  ShieldCheck, Send, Crown, User, Briefcase
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  collection, query, onSnapshot, doc, 
  updateDoc, serverTimestamp, deleteDoc,
  orderBy
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import { HiringInquiry, HiringInquiryStatus } from "../../types";
import { safeFormat } from "../../lib/utils";
import { useAuth } from "../../contexts/AuthContext";

const STATUS_CONFIG: Record<HiringInquiryStatus, { label: string; bg: string; text: string; icon: any }> = {
  new: { label: "New Inquiry", bg: "bg-indigo-500/10", text: "text-indigo-400", icon: Inbox },
  under_review: { label: "Under Review", bg: "bg-amber-500/10", text: "text-amber-400", icon: Clock },
  replied: { label: "Replied", bg: "bg-purple-500/10", text: "text-purple-400", icon: Mail },
  matched: { label: "Matched", bg: "bg-emerald-500/10", text: "text-emerald-400", icon: UserCheck },
  in_discussion: { label: "In Discussion", bg: "bg-blue-500/10", text: "text-blue-400", icon: MessageSquare },
  active: { label: "Active", bg: "bg-rose-500/10", text: "text-rose-400", icon: Zap },
  completed: { label: "Completed", bg: "bg-slate-500/10", text: "text-slate-400", icon: CheckCircle },
  rejected: { label: "Rejected", bg: "bg-red-500/10", text: "text-red-400", icon: XCircle },
};

export default function AdminInquiriesPage() {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState<HiringInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<HiringInquiryStatus | "all">("all");
  const [selectedInquiry, setSelectedInquiry] = useState<HiringInquiry | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "hiringInquiries"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setInquiries(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HiringInquiry)));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const filteredInquiries = inquiries.filter(i => {
    const matchesSearch = 
      i.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.projectTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || i.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleUpdateStatus = async (id: string, status: HiringInquiryStatus) => {
    try {
      await updateDoc(doc(db, "hiringInquiries", id), {
        status,
        updatedAt: serverTimestamp()
      });
      if (selectedInquiry?.id === id) {
        setSelectedInquiry(prev => prev ? { ...prev, status } : null);
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleSendReply = async () => {
    if (!selectedInquiry || !replyText.trim()) return;
    setSendingReply(true);
    try {
      const newReply = {
        id: crypto.randomUUID(),
        senderId: user?.uid || "admin",
        text: replyText,
        createdAt: new Date().toISOString()
      };

      await updateDoc(doc(db, "hiringInquiries", selectedInquiry.id), {
        replies: [...(selectedInquiry.replies || []), newReply],
        status: "replied",
        updatedAt: serverTimestamp()
      });

      setReplyText("");
      // In a real app, this would trigger an email to the client
    } catch (error) {
      console.error("Error sending reply:", error);
    } finally {
      setSendingReply(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this inquiry?")) return;
    try {
      await deleteDoc(doc(db, "hiringInquiries", id));
      if (selectedInquiry?.id === id) setSelectedInquiry(null);
    } catch (error) {
      console.error("Error deleting inquiry:", error);
    }
  };

  return (
    <div className="p-8 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter mb-2 italic">Hiring Requests</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Manage project inquiries and match talent</p>
        </div>

        <div className="flex items-center gap-4">
           <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
              <input 
                type="text" 
                placeholder="Search Inquiries..."
                className="pl-12 pr-6 py-3 bg-slate-900 border border-white/5 rounded-2xl text-xs font-bold text-white uppercase tracking-widest focus:outline-none focus:border-indigo-500/50 transition-all w-64"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
           
           <div className="flex bg-slate-900 p-1 rounded-2xl border border-white/5">
              {(["all", "new", "under_review", "replied"] as const).map((filter) => (
                 <button
                   key={filter}
                   onClick={() => setStatusFilter(filter)}
                   className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                     statusFilter === filter ? 'bg-white text-black' : 'text-slate-500 hover:text-white'
                   }`}
                 >
                    {filter}
                 </button>
              ))}
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* List View */}
        <div className={`lg:col-span- ${selectedInquiry ? 'lg:col-span-5' : 'lg:col-span-12'} transition-all duration-500`}>
          <div className="space-y-4">
            {filteredInquiries.map((inquiry) => {
              const config = STATUS_CONFIG[inquiry.status];
              const Icon = config.icon;
              return (
                <motion.div
                  key={inquiry.id}
                  layoutId={inquiry.id}
                  onClick={() => setSelectedInquiry(inquiry)}
                  className={`p-6 bg-slate-900 border transition-all cursor-pointer group rounded-3xl ${
                    selectedInquiry?.id === inquiry.id 
                      ? 'border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.15)] ring-1 ring-indigo-500' 
                      : 'border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${config.bg} ${config.text}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-white uppercase tracking-tight">{inquiry.projectTitle}</h3>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{inquiry.fullName}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-[0.2em] ${config.bg} ${config.text}`}>
                      {config.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                       <DollarSign className="w-3 h-3 text-emerald-400" />
                       {inquiry.budget.currency} {inquiry.budget.min} {inquiry.budget.type === 'range' ? `- ${inquiry.budget.max}` : ''}
                    </div>
                    <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                       <Briefcase className="w-3 h-3 text-indigo-400" />
                       {inquiry.talentType.replace('_', ' ')}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/5 text-[9px] font-bold text-slate-600 uppercase tracking-[0.15em]">
                    <span>{safeFormat(inquiry.createdAt, 'MMM d, yyyy')}</span>
                    <ChevronRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${selectedInquiry?.id === inquiry.id ? 'rotate-90' : ''}`} />
                  </div>
                </motion.div>
              );
            })}

            {filteredInquiries.length === 0 && (
              <div className="p-20 text-center border-2 border-dashed border-white/5 rounded-[3rem]">
                 <Inbox className="w-12 h-12 text-slate-800 mx-auto mb-4" />
                 <p className="text-slate-600 font-bold uppercase tracking-widest text-xs">No project requests found</p>
              </div>
            )}
          </div>
        </div>

        {/* Detail View */}
        <AnimatePresence>
          {selectedInquiry && (
            <motion.div 
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 50, opacity: 0 }}
              className="lg:col-span-7"
            >
              <div className="bg-slate-900 border border-white/10 rounded-[3rem] overflow-hidden sticky top-8 shadow-2xl">
                {/* Header */}
                <div className="p-8 border-b border-white/5 bg-slate-950/50 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setSelectedInquiry(null)}
                      className="p-2 hover:bg-white/5 rounded-xl text-slate-500 lg:hidden"
                    >
                      <ChevronRight className="w-5 h-5 rotate-180" />
                    </button>
                    <div>
                      <h2 className="text-xl font-black text-white uppercase tracking-tight italic">{selectedInquiry.projectTitle}</h2>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-1">Request ID: {selectedInquiry.id.slice(0, 8)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => handleDelete(selectedInquiry.id)}
                      className="p-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all rounded-full"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-8 space-y-8 max-h-[calc(100vh-250px)] overflow-y-auto custom-scrollbar">
                  {/* Status & Actions */}
                  <div className="p-6 bg-slate-950/30 rounded-[2rem] border border-white/5">
                     <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-4">Set Request Status</label>
                     <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {(Object.keys(STATUS_CONFIG) as HiringInquiryStatus[]).map((status) => (
                           <button
                             key={status}
                             onClick={() => handleUpdateStatus(selectedInquiry.id, status)}
                             className={`px-3 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 border ${
                               selectedInquiry.status === status 
                                ? 'bg-white text-black border-white' 
                                : 'bg-white/5 text-slate-500 border-white/5 hover:border-white/10 hover:text-slate-300'
                             }`}
                           >
                              {status.replace('_', ' ')}
                           </button>
                        ))}
                     </div>
                  </div>

                  {/* Info Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                       <section>
                          <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block mb-3">Client Information</label>
                          <div className="space-y-4">
                             <div className="flex items-center gap-4 group">
                                <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-white transition-colors">
                                   <User className="w-5 h-5" />
                                </div>
                                <div>
                                   <p className="text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-widest">Full Name</p>
                                   <p className="text-sm font-black text-white uppercase tracking-tight">{selectedInquiry.fullName}</p>
                                </div>
                             </div>
                             <div className="flex items-center gap-4 group">
                                <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-white transition-colors">
                                   <Mail className="w-5 h-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                   <p className="text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-widest">Email Address</p>
                                   <p className="text-sm font-black text-white tracking-tight truncate">{selectedInquiry.email}</p>
                                </div>
                                <button className="p-2 hover:bg-indigo-500/20 text-indigo-400 rounded-lg">
                                   <ExternalLink className="w-4 h-4" />
                                </button>
                             </div>
                             {selectedInquiry.companyName && (
                               <div className="flex items-center gap-4 group">
                                  <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-white transition-colors">
                                     <Building className="w-5 h-5" />
                                  </div>
                                  <div>
                                     <p className="text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-widest">Company / Brand</p>
                                     <p className="text-sm font-black text-white uppercase tracking-tight">{selectedInquiry.companyName}</p>
                                  </div>
                               </div>
                             )}
                          </div>
                       </section>

                       <section>
                          <label className="text-[9px] font-black text-emerald-400 uppercase tracking-widest block mb-3">Project Scope</label>
                          <div className="p-6 bg-slate-950/20 rounded-3xl border border-white/5 space-y-4">
                             <div>
                                <p className="text-[10px] font-bold text-slate-600 uppercase mb-1 tracking-widest italic">Hiring Goal</p>
                                <p className="text-xs font-black text-white uppercase tracking-widest leading-none">{selectedInquiry.talentType.replace('_', ' ')} • {selectedInquiry.serviceCategory}</p>
                             </div>
                             <div className="flex justify-between items-center py-4 border-y border-white/5">
                                <div>
                                   <p className="text-[10px] font-bold text-slate-600 uppercase mb-1 tracking-widest">Budget</p>
                                   <p className="text-sm font-black text-emerald-400">{selectedInquiry.budget.currency} {selectedInquiry.budget.min} {selectedInquiry.budget.type === 'range' ? `- ${selectedInquiry.budget.max}` : ''}</p>
                                </div>
                                <div className="text-right">
                                   <p className="text-[10px] font-bold text-slate-600 uppercase mb-1 tracking-widest">Timeline</p>
                                   <p className="text-xs font-black text-white uppercase tracking-tight">{selectedInquiry.timeline}</p>
                                </div>
                             </div>
                             <div className="flex justify-between items-center">
                                <div>
                                   <p className="text-[10px] font-bold text-slate-600 uppercase mb-1 tracking-widest">Expertise</p>
                                   <span className="px-2 py-1 bg-white/5 rounded text-[10px] font-black text-white uppercase tracking-widest">
                                      {selectedInquiry.experienceLevel}
                                   </span>
                                </div>
                                <div className="text-right">
                                   <p className="text-[10px] font-bold text-slate-600 uppercase mb-1 tracking-widest">Contact via</p>
                                   <span className="px-2 py-1 bg-indigo-500/20 rounded text-[10px] font-black text-indigo-400 uppercase tracking-widest">
                                      {selectedInquiry.contactMethod}
                                   </span>
                                </div>
                             </div>
                          </div>
                       </section>
                    </div>

                    <div className="space-y-6">
                       <section>
                          <label className="text-[9px] font-black text-purple-400 uppercase tracking-widest block mb-3">Project Context</label>
                          <div className="space-y-6">
                             <div>
                                <p className="text-[10px] font-bold text-slate-600 uppercase mb-2 tracking-widest italic">Summary</p>
                                <p className="text-sm text-slate-300 leading-relaxed font-medium">{selectedInquiry.projectSummary}</p>
                             </div>
                             <div>
                                <p className="text-[10px] font-bold text-slate-600 uppercase mb-2 tracking-widest italic">Description</p>
                                <div className="p-6 bg-slate-950/40 rounded-3xl border border-white/5 text-xs text-white leading-relaxed font-medium whitespace-pre-wrap max-h-48 overflow-y-auto">
                                   {selectedInquiry.projectDescription}
                                </div>
                             </div>
                             {selectedInquiry.additionalNotes && (
                               <div>
                                  <p className="text-[10px] font-bold text-slate-600 uppercase mb-2 tracking-widest italic">Additional Notes</p>
                                  <p className="text-xs text-slate-400 leading-relaxed font-medium italic">"{selectedInquiry.additionalNotes}"</p>
                               </div>
                             )}
                          </div>
                       </section>
                    </div>
                  </div>

                  {/* Messaging / Reply Section */}
                  <section className="pt-8 border-t border-white/5">
                     <div className="flex items-center justify-between mb-6">
                        <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                           <MessageSquare className="w-3 h-3" />
                           Communication History
                        </label>
                        <span className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">
                           {selectedInquiry.replies?.length || 0} Messages recorded
                        </span>
                     </div>

                     <div className="space-y-4 mb-8">
                        {selectedInquiry.replies?.map((reply) => (
                          <div 
                            key={reply.id} 
                            className={`p-5 rounded-3xl max-w-[80%] ${
                              reply.senderId === user?.uid 
                                ? 'bg-indigo-600 text-white ml-auto rounded-tr-none' 
                                : 'bg-slate-800 text-white mr-auto rounded-tl-none border border-white/5'
                            }`}
                          >
                             <p className="text-xs font-medium leading-relaxed">{reply.text}</p>
                             <p className="mt-2 text-[8px] font-bold opacity-40 uppercase tracking-widest text-right">
                                {safeFormat(reply.createdAt, 'MMM d, HH:mm')}
                             </p>
                          </div>
                        ))}
                        {(!selectedInquiry.replies || selectedInquiry.replies.length === 0) && (
                           <div className="py-12 text-center text-slate-700 font-black uppercase tracking-widest text-[10px] italic">
                              No admin replies yet. Start the conversation below.
                           </div>
                        )}
                     </div>

                     <div className="p-6 bg-slate-950/50 rounded-[2.5rem] border border-white/10 shadow-xl">
                        <textarea
                          rows={3}
                          placeholder="Type your reply to the client..."
                          className="w-full bg-transparent border-none text-white placeholder:text-slate-700 text-sm focus:outline-none resize-none px-2 py-2"
                          value={replyText}
                          onChange={e => setReplyText(e.target.value)}
                        />
                        <div className="flex items-center justify-between mt-4">
                           <div className="flex items-center gap-4 text-[9px] font-black text-slate-600 uppercase tracking-widest px-2">
                              <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Admin Verified</span>
                           </div>
                           <button
                             disabled={sendingReply || !replyText.trim()}
                             onClick={handleSendReply}
                             className="px-6 py-3 bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-indigo-400 hover:text-white transition-all transform active:scale-95 disabled:opacity-50 flex items-center gap-2"
                           >
                              {sendingReply ? "Sending..." : "Send Reply"}
                              {!sendingReply && <Send className="w-3 h-3" />}
                           </button>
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
