import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, orderBy } from "firebase/firestore";
import { db } from "../lib/firebase";
import { ProjectRequirement, Proposal } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  Filter, 
  Briefcase, 
  DollarSign, 
  Clock, 
  ArrowRight, 
  Zap, 
  ShieldCheck, 
  CheckCircle2,
  Crown,
  Send,
  Link as LinkIcon,
  X,
  FileText
} from "lucide-react";
import { safeFormat } from "../lib/utils";
import ProposalAgreementCard from "../components/marketplace/ProposalAgreementCard";

export default function MarketplacePage() {
  const { profile } = useAuth();
  const [requirements, setRequirements] = useState<ProjectRequirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [selectedReq, setSelectedReq] = useState<ProjectRequirement | null>(null);
  const [isProposalModalOpen, setIsProposalModalOpen] = useState(false);
  
  // Proposal Form State
  const [proposalData, setProposalData] = useState({
    price: 0,
    timeline: "",
    message: "",
    portfolioLinks: [""],
    deliverables: [""],
    termsAgreed: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, "projectRequirements"), 
      where("status", "in", ["new", "under_review"])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      
      // Client-side sorting to avoid the need for a composite index (status, createdAt)
      const sorted = data.sort((a, b) => {
         // Handle both Firestore Timestamps and string dates
         const timeA = a.createdAt?.toMillis?.() || new Date(a.createdAt || 0).getTime();
         const timeB = b.createdAt?.toMillis?.() || new Date(b.createdAt || 0).getTime();
         return timeB - timeA;
      });

      setRequirements(sorted as ProjectRequirement[]);
      setLoading(false);
    }, (err) => {
      console.error("Marketplace fetch error:", err);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const filteredReqs = requirements.filter(req => {
    const matchesSearch = req.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         req.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || req.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleSendProposal = async () => {
    if (!selectedReq || !profile) return;
    setIsSubmitting(true);

    try {
      const proposal: Omit<Proposal, "id"> = {
        requirementId: selectedReq.id,
        talentId: profile.uid,
        clientId: selectedReq.clientId,
        price: proposalData.price,
        timeline: proposalData.timeline,
        message: proposalData.message,
        portfolioLinks: proposalData.portfolioLinks.filter(l => l.trim() !== ""),
        deliverables: proposalData.deliverables.filter(d => d.trim() !== ""),
        termsAgreed: proposalData.termsAgreed,
        status: "pending_admin",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        talent: {
          displayName: profile.displayName || profile.fullName || "Anonymous",
          photoURL: profile.photoURL,
          role: profile.role
        },
        projectTitle: selectedReq.title
      };

      await addDoc(collection(db, "proposals"), proposal);

      // Notify Admin
      await addDoc(collection(db, "notifications"), {
        userId: "admin", // Special keyword or we could find real admin UIDs
        title: "New Proposal for Review",
        message: `${profile.displayName || "A talent"} submitted a proposal for ${selectedReq.title}`,
        type: "proposal_approved", // Reuse or specific
        read: false,
        link: "/admin",
        createdAt: serverTimestamp()
      });

      setIsProposalModalOpen(false);
      setSelectedReq(null);
      setProposalData({ 
        price: 0, 
        timeline: "", 
        message: "", 
        portfolioLinks: [""],
        deliverables: [""],
        termsAgreed: false
      });
      alert("Proposal submitted with high-fidelity! Awaiting administrative approval.");
    } catch (error) {
      console.error("Proposal submission error:", error);
      alert("Transmission failed. Re-verify orbital parameters.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pt-32 pb-20 min-h-screen bg-slate-950 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <span className="micro-label !text-indigo-400">Tactical Marketplace</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tighter italic">Live Assignments</h1>
            <p className="text-slate-500 mt-2 font-medium tracking-wide">Select high-yield projects and deploy your specialized expertise.</p>
          </div>

          <div className="flex gap-4">
            <div className="relative group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-white transition-colors" />
              <input 
                type="text"
                placeholder="Search Signals..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full md:w-80 bg-white/[0.02] border border-white/10 rounded-[1.5rem] py-4 pl-14 pr-6 text-sm text-white font-bold tracking-widest outline-none focus:border-indigo-500/50 transition-all placeholder:text-slate-700"
              />
            </div>
            <button className="p-4 bg-white/[0.02] border border-white/10 rounded-2xl text-slate-500 hover:text-white transition-colors">
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="luxury-card overflow-hidden !p-10 animate-pulse space-y-6">
                <div className="flex justify-between">
                  <div className="h-5 bg-slate-900 rounded-full w-20" />
                  <div className="h-5 bg-slate-900 rounded-full w-12" />
                </div>
                <div className="h-8 bg-slate-900 rounded-xl w-3/4" />
                <div className="space-y-3">
                  <div className="h-4 bg-slate-900 rounded-lg w-full" />
                  <div className="h-4 bg-slate-900 rounded-lg w-5/6" />
                </div>
                <div className="pt-6 border-t border-white/5 grid grid-cols-2 gap-4">
                  <div className="h-4 bg-slate-900 rounded-lg w-1/2" />
                  <div className="h-4 bg-slate-900 rounded-lg w-1/2 ml-auto" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredReqs.map(req => (
              <motion.div
                key={req.id}
                layoutId={req.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="luxury-card !p-6 md:!p-10 group hover:border-indigo-500/30 transition-all cursor-pointer relative overflow-hidden"
                onClick={() => {
                  setSelectedReq(req);
                  setIsProposalModalOpen(true);
                }}
              >
                <div className="absolute top-0 right-0 p-8 opacity-5 -rotate-12 group-hover:rotate-0 transition-transform">
                   <Zap className="w-24 h-24" />
                </div>

                <div className="flex justify-between items-start mb-6">
                  <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-black text-white/40 uppercase tracking-widest">{req.type}</span>
                  <div className="flex items-center gap-1 text-emerald-400">
                    <Zap className="w-3 h-3" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Active</span>
                  </div>
                </div>

                <h3 className="text-xl font-black text-white uppercase tracking-tight mb-4 group-hover:text-indigo-400 transition-colors italic">{req.title}</h3>
                <p className="text-slate-500 text-sm mb-8 line-clamp-3 leading-relaxed font-medium">{req.description}</p>
                
                <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/5">
                  <div className="flex items-center gap-3">
                    <DollarSign className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-black text-white tracking-widest leading-none">{req.budgetRange}</span>
                  </div>
                  <div className="flex items-center gap-3 justify-end">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <span className="text-xs font-black text-slate-400 tracking-widest leading-none uppercase">{req.timeline}</span>
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between group-hover:translate-x-1 transition-transform">
                   <span className="micro-label opacity-40">Deployed {req.createdAt ? safeFormat(req.createdAt, 'MMM d') : 'recently'}</span>
                   <div className="text-indigo-400 flex items-center gap-2 font-black text-[10px] uppercase tracking-[0.2em]">
                      Deploy <ArrowRight className="w-4 h-4" />
                   </div>
                </div>
              </motion.div>
            ))}
            
            {filteredReqs.length === 0 && (
               <div className="col-span-full py-40 glassmatic rounded-3xl border-2 border-dashed border-white/5 flex flex-col items-center justify-center">
                  <Zap className="w-16 h-16 text-slate-800 mb-6" />
                  <p className="text-slate-500 font-bold uppercase tracking-widest">No matching signals intercepted.</p>
               </div>
            )}
          </div>
        )}
      </div>

      {/* Proposal Modal */}
      <AnimatePresence>
        {isProposalModalOpen && selectedReq && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-xl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-2xl glassmatic p-6 md:p-12 rounded-[2rem] md:rounded-[3.5rem] border-white/10 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-6 md:p-12 opacity-[0.03] pointer-events-none">
                 <Briefcase className="w-48 h-48" />
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8 md:mb-12">
                <div>
                  <h2 className="text-2xl md:text-4xl font-black text-white italic uppercase tracking-tighter mb-2">Proposal Ops</h2>
                  <p className="micro-label text-indigo-400 max-w-[200px] md:max-w-none truncate">Assignment: {selectedReq.title}</p>
                </div>
                <button onClick={() => setIsProposalModalOpen(false)} className="p-3 md:p-4 bg-white/5 rounded-full hover:bg-white/10 transition-colors self-end sm:self-auto">
                  <X className="w-5 h-5 md:w-6 md:h-6 text-white" />
                </button>
              </div>

              <div className="space-y-6 md:space-y-8 max-h-[60vh] overflow-y-auto pr-4 custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                  <div>
                    <label className="micro-label mb-4 block">Proposed Valuation (USD)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                      <input 
                        type="number"
                        value={proposalData.price}
                        onChange={(e) => setProposalData({...proposalData, price: Number(e.target.value)})}
                        className="premium-input !pl-16 font-black tracking-widest"
                        placeholder="5000"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="micro-label mb-4 block">Execution Timeline</label>
                    <div className="relative">
                      <Clock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                      <input 
                        type="text"
                        value={proposalData.timeline}
                        onChange={(e) => setProposalData({...proposalData, timeline: e.target.value})}
                        className="premium-input !pl-16 font-black uppercase tracking-widest"
                        placeholder="14 Business Days"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="micro-label mb-4 block">Strategic Message</label>
                  <textarea 
                    value={proposalData.message}
                    onChange={(e) => setProposalData({...proposalData, message: e.target.value})}
                    className="premium-input min-h-[150px] py-6 italic font-medium leading-relaxed"
                    placeholder="Describe your tactical approach and specialized expertise for this assignment..."
                  />
                </div>

                <div>
                  <label className="micro-label mb-4 block">Formal Deliverables</label>
                  <div className="space-y-4">
                    {proposalData.deliverables.map((item, idx) => (
                      <div key={idx} className="relative group">
                        <FileText className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-white transition-colors" />
                        <input 
                          type="text"
                          value={item}
                          onChange={(e) => {
                            const newItems = [...proposalData.deliverables];
                            newItems[idx] = e.target.value;
                            setProposalData({...proposalData, deliverables: newItems});
                          }}
                          className="premium-input !pl-14 text-xs font-bold tracking-widest"
                          placeholder="e.g. High-Fidelity UI/UX Components..."
                        />
                      </div>
                    ))}
                    <button 
                      type="button" 
                      onClick={() => setProposalData({...proposalData, deliverables: [...proposalData.deliverables, ""]})}
                      className="w-full py-4 border-2 border-dashed border-white/5 rounded-2xl micro-label hover:border-white/20 transition-all"
                    >
                      + Add Formal Deliverable
                    </button>
                  </div>
                </div>

                <div>
                  <label className="micro-label mb-4 block">Portfolio Assets (Links)</label>
                  <div className="space-y-4">
                    {proposalData.portfolioLinks.map((link, idx) => (
                      <div key={idx} className="relative group">
                        <LinkIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-white transition-colors" />
                        <input 
                          type="text"
                          value={link}
                          onChange={(e) => {
                            const newLinks = [...proposalData.portfolioLinks];
                            newLinks[idx] = e.target.value;
                            setProposalData({...proposalData, portfolioLinks: newLinks});
                          }}
                          className="premium-input !pl-14 text-xs font-bold tracking-widest"
                          placeholder="https://behance.net/work/..."
                        />
                      </div>
                    ))}
                    <button 
                      type="button" 
                      onClick={() => setProposalData({...proposalData, portfolioLinks: [...proposalData.portfolioLinks, ""]})}
                      className="w-full py-4 border-2 border-dashed border-white/5 rounded-2xl micro-label hover:border-white/20 transition-all"
                    >
                      + Add Tactical Asset
                    </button>
                  </div>
                </div>

                <div className="bg-indigo-600/5 rounded-3xl p-6 border border-indigo-500/10">
                  <div className="flex items-start gap-4 mb-4">
                    <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-1" />
                    <div>
                      <h5 className="text-[10px] font-black text-white uppercase tracking-tight mb-1">Service Level Agreement</h5>
                      <p className="text-[9px] text-slate-500 font-medium leading-relaxed">
                        By deploying this proposal, you agree to fulfill the stated deliverables within the proposed timeline. Failure to comply may result in loss of trust score and administrative action.
                      </p>
                    </div>
                  </div>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        checked={proposalData.termsAgreed}
                        onChange={(e) => setProposalData({...proposalData, termsAgreed: e.target.checked})}
                        className="peer sr-only"
                      />
                      <div className="w-4 h-4 border-2 border-white/20 rounded-md peer-checked:bg-indigo-600 peer-checked:border-indigo-600 transition-all" />
                      <CheckCircle2 className="absolute inset-0 w-4 h-4 text-white scale-0 peer-checked:scale-100 transition-transform" />
                    </div>
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest group-hover:text-slate-300 transition-colors">
                      I authorize and agree to the tactical service protocol
                    </span>
                  </label>
                </div>
              </div>

              <div className="pt-8 md:pt-12 border-t border-white/5 flex flex-col sm:flex-row gap-4 md:gap-6">
                <button 
                  onClick={() => setIsProposalModalOpen(false)}
                  className="flex-1 py-4 md:py-5 border border-white/10 rounded-2xl micro-label hover:bg-white/5 transition-colors uppercase tracking-[0.2em]"
                >
                  Regress
                </button>
                <button 
                  onClick={handleSendProposal}
                  disabled={isSubmitting || !proposalData.price || !proposalData.timeline || !proposalData.message || !proposalData.termsAgreed}
                  className="flex-1 luxury-button !rounded-2xl !py-4 md:!py-5 uppercase tracking-[0.2em] disabled:grayscale disabled:opacity-30"
                >
                  {isSubmitting ? "Locking Signal..." : "Deploy Proposal"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
