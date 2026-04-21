import { useState, FC } from "react";
import { Proposal, ProjectRequirement } from "../../types";
import { 
  FileText, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ChevronDown, 
  ChevronUp,
  ShieldCheck,
  AlertCircle,
  Link as LinkIcon,
  MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { safeFormat } from "../../lib/utils";

interface ProposalAgreementCardProps {
  proposal: Proposal;
  requirement?: ProjectRequirement;
  isClient?: boolean;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
  isSubmitting?: boolean;
}

const ProposalAgreementCard: FC<ProposalAgreementCardProps> = ({ 
  proposal, 
  requirement, 
  isClient = false,
  onAccept,
  onReject,
  isSubmitting = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasAgreedToTerms, setHasAgreedToTerms] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'rejected': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'pending_client': return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
      case 'pending_admin': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.replace('_', ' ').toUpperCase();
  };

  return (
    <div className={`luxury-card !p-0 overflow-hidden border-white/5 hover:border-white/10 transition-all ${proposal.status === 'accepted' ? 'ring-1 ring-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.05)]' : ''}`}>
      {/* Header Section */}
      <div className="p-6 md:p-8 bg-white/[0.02] border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4 md:gap-6">
          <div className="relative shrink-0">
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl overflow-hidden border border-white/10">
              <img 
                src={proposal.talent?.photoURL || `https://ui-avatars.com/api/?name=${proposal.talent?.displayName || 'Talent'}&background=0D0D0D&color=fff`}
                alt="Talent"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-1 -right-1 p-1 bg-slate-950 rounded-lg border border-white/10">
              <ShieldCheck className="w-3 h-3 text-indigo-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-lg md:text-xl font-black text-white uppercase tracking-tight italic">
                {isClient ? proposal.talent?.displayName : "Service Proposal"}
              </h3>
              <span className={`px-2.5 py-0.5 rounded-full text-[8px] font-black border ${getStatusColor(proposal.status)}`}>
                {getStatusLabel(proposal.status)}
              </span>
            </div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
              Request Ref: {proposal.projectTitle || "N/A"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 md:gap-8 justify-between md:justify-end border-t md:border-t-0 border-white/5 pt-4 md:pt-0">
          <div className="text-right">
            <p className="micro-label opacity-40 mb-1">Proposed Valuation</p>
            <p className="text-xl md:text-2xl font-black text-white italic tracking-tight">${proposal.price.toLocaleString()}</p>
          </div>
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
          >
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 md:p-10 space-y-10 border-b border-white/5">
              {/* Proposal Details Grid */}
              <div className="grid md:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <div>
                    <h4 className="micro-label text-indigo-400 mb-4 flex items-center gap-2">
                      <FileText className="w-3 h-3" />
                      Strategic Approach
                    </h4>
                    <p className="text-sm md:text-base text-slate-400 italic font-medium leading-relaxed bg-white/[0.01] p-6 rounded-2xl border border-white/5">
                      "{proposal.message}"
                    </p>
                  </div>

                  {proposal.portfolioLinks && proposal.portfolioLinks.length > 0 && (
                    <div>
                      <h4 className="micro-label text-indigo-400 mb-4 flex items-center gap-2">
                        <LinkIcon className="w-3 h-3" />
                        Verification Assets
                      </h4>
                      <div className="flex flex-wrap gap-3">
                        {proposal.portfolioLinks.map((link, idx) => (
                          <a 
                            key={idx}
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold text-slate-400 hover:text-white hover:border-white/20 transition-all"
                          >
                            <LinkIcon className="w-3 h-3" />
                            Asset {idx + 1}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-8">
                  <div>
                    <h4 className="micro-label text-indigo-400 mb-4 flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                      Execution Schedule
                    </h4>
                    <div className="p-6 bg-slate-900/50 rounded-2xl border border-white/5 flex items-center justify-between">
                      <span className="text-xs font-black text-white uppercase tracking-widest">Target Delivery</span>
                      <span className="text-xs font-black text-indigo-400 uppercase tracking-widest">{proposal.timeline}</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="micro-label text-indigo-400 mb-4 flex items-center gap-2">
                      <ShieldCheck className="w-3 h-3" />
                      Formal Deliverables
                    </h4>
                    <ul className="space-y-3">
                      {['Project Architecture & Design', 'High-Fidelity Production', 'Quality Control Audit', 'Final Deployment'].map((item, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-[11px] font-medium text-slate-500">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Deal Status & Terms */}
              <div className="pt-10 border-t border-white/5">
                <div className="bg-indigo-600/5 rounded-3xl p-6 md:p-8 border border-indigo-500/10">
                   <div className="flex items-start gap-4 mb-6">
                      <AlertCircle className="w-5 h-5 text-indigo-400 shrink-0 mt-1" />
                      <div>
                        <h5 className="text-sm font-black text-white uppercase tracking-tight mb-2">Service Agreement Terms</h5>
                        <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                          By accepting this proposal, you enter into a formal development engagement. Payment will be escrowed via the Shravion Trust Engine, ensuring safe delivery for both parties. All disputes are handled via internal administrative audit.
                        </p>
                      </div>
                   </div>
                   
                   {isClient && proposal.status === 'pending_client' && (
                     <label className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative">
                          <input 
                            type="checkbox" 
                            checked={hasAgreedToTerms}
                            onChange={(e) => setHasAgreedToTerms(e.target.checked)}
                            className="peer sr-only"
                          />
                          <div className="w-5 h-5 border-2 border-white/20 rounded-md peer-checked:bg-indigo-600 peer-checked:border-indigo-600 transition-all" />
                          <CheckCircle2 className="absolute inset-0 w-5 h-5 text-white scale-0 peer-checked:scale-100 transition-transform" />
                        </div>
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover:text-slate-300 transition-colors">
                          I acknowledge and accept the Strategic Engagement Terms
                        </span>
                     </label>
                   )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer / Actions Section */}
      <div className="p-4 md:p-6 bg-slate-950 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em]">Audit Timestamp: {proposal.createdAt ? safeFormat(proposal.createdAt, 'yyyy.MM.dd HH:mm') : 'Syncing'}</span>
        </div>

        <div className="flex items-center gap-3">
          {isClient && proposal.status === 'pending_client' ? (
            <>
              <button 
                onClick={() => onReject?.(proposal.id)}
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-rose-500 hover:border-rose-500/30 transition-all flex items-center gap-2"
              >
                <XCircle className="w-3 h-3" />
                Reject
              </button>
              <button 
                onClick={() => onAccept?.(proposal.id)}
                disabled={isSubmitting || !hasAgreedToTerms}
                className="luxury-button !py-2.5 !px-8 !rounded-xl !text-[10px] !uppercase !tracking-widest disabled:opacity-30 disabled:cursor-not-allowed group"
              >
                <CheckCircle2 className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                Authorize Agreement
              </button>
            </>
          ) : (
            <div className="flex items-center gap-4">
               {proposal.status === 'pending_admin' ? (
                 <div className="flex items-center gap-2 text-amber-500/60 font-black text-[9px] uppercase tracking-widest border border-amber-500/20 px-4 py-2 rounded-xl bg-amber-500/5">
                    <Clock className="w-3 h-3" />
                    Security Clearance In Progress
                 </div>
               ) : (
                 <LinkIcon className="luxury-button !bg-white/5 !border-white/10 !p-2 !rounded-lg text-white/40 hover:text-white" />
               )}
               <button 
                 onClick={() => setIsExpanded(!isExpanded)}
                 className="text-[10px] font-black text-white uppercase tracking-widest hover:text-indigo-400 transition-colors"
               >
                 {isExpanded ? "Minimize Trace" : "View Full Protocol"}
               </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProposalAgreementCard;
