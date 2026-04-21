import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../contexts/AuthContext";
import { 
  Zap, 
  DollarSign, 
  Clock, 
  Award, 
  TrendingUp, 
  ShieldCheck, 
  FileText, 
  ArrowRight,
  Crown,
  Eye,
  MessageSquare,
  BarChart3
} from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { auth, db } from "../lib/firebase";
import { collection, query, where, onSnapshot, updateDoc, doc, serverTimestamp, addDoc } from "firebase/firestore";
import { ProjectRequirement, Deal, Proposal } from "../types";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ProposalStatus } from "../types";
import ProposalAgreementCard from "../components/marketplace/ProposalAgreementCard";

export default function Dashboard() {
  const { profile } = useAuth();
  const [requirements, setRequirements] = useState<ProjectRequirement[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!profile?.uid) return;

    const reqQuery = profile.role === 'brand' 
      ? query(collection(db, "projectRequirements"), where("clientId", "==", profile.uid))
      : query(collection(db, "projectRequirements"), where("status", "in", ["new", "under_review", "active"]));

    const unsubReq = onSnapshot(reqQuery, (snapshot) => {
      setRequirements(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ProjectRequirement)));
    });

    const dealQuery = profile.role === 'brand'
      ? query(collection(db, "deals"), where("clientId", "==", profile.uid))
      : query(collection(db, "deals"), where("talentId", "==", profile.uid));

    const unsubDeals = onSnapshot(dealQuery, (snapshot) => {
      setDeals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deal)));
    });

    const proposalQuery = profile.role === 'brand'
      ? query(collection(db, "proposals"), where("clientId", "==", profile.uid))
      : query(collection(db, "proposals"), where("talentId", "==", profile.uid));

    const unsubProposals = onSnapshot(proposalQuery, (snapshot) => {
      setProposals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Proposal)));
    });

    return () => {
      unsubReq();
      unsubDeals();
      unsubProposals();
    };
  }, [profile?.uid, profile?.role]);

  const analytics = useMemo(() => {
    if (!profile) return null;

    if (profile.role === 'brand') {
      const activeDeals = deals.filter(d => d.status !== 'completed' && d.status !== 'cancelled').length;
      const completedDeals = deals.filter(d => d.status === 'completed').length;
      return {
        requestsCount: requirements.length,
        activeDeals,
        completedDeals,
        totalSpent: deals.reduce((acc, d) => acc + (d.paymentStatus === 'fully_paid' ? d.totalValue : 0), 0)
      };
    } else {
      const myRequests = requirements.filter(r => r.recommendations?.some(rec => rec.talentId === profile.uid));
      const totalEarnings = deals.reduce((acc, d) => acc + (d.paymentStatus === 'fully_paid' ? d.talentEarnings : 0), 0);
      return {
        viewCount: profile.stats?.viewCount || 0,
        requestsCount: myRequests.length,
        totalEarnings,
        acceptanceRate: profile.stats?.acceptanceRate || 0,
        performanceData: [
          { name: 'Mon', value: 400 },
          { name: 'Tue', value: 300 },
          { name: 'Wed', value: 600 },
          { name: 'Thu', value: 800 },
          { name: 'Fri', value: 500 },
          { name: 'Sat', value: 900 },
          { name: 'Sun', value: 1100 },
        ]
      };
    }
  }, [profile, requirements, deals]);

  if (!profile || !analytics) return null;

  const isBrand = profile.role === 'brand';

  const handleProposalAction = async (proposalId: string, action: 'accepted' | 'rejected') => {
    setIsSubmitting(true);
    try {
      const proposal = proposals.find(p => p.id === proposalId);
      if (!proposal) return;

      await updateDoc(doc(db, "proposals", proposalId), {
        status: action,
        updatedAt: serverTimestamp()
      });

      // Notify Talent
      await addDoc(collection(db, "notifications"), {
        userId: proposal.talentId,
        title: action === 'accepted' ? "Proposal Accepted!" : "Proposal Update",
        message: action === 'accepted' 
          ? `Your proposal for ${proposal.projectTitle} was accepted. A deal record will be initialized.`
          : `Your proposal for ${proposal.projectTitle} was declined by the client.`,
        type: action === 'accepted' ? "proposal_accepted" : "project_update",
        read: false,
        link: "/dashboard",
        createdAt: serverTimestamp()
      });

      if (action === 'accepted') {
        alert("Selection locked. Admin will now initialize the financial vector (Deal).");
      }
    } catch (error) {
      console.error("Proposal action error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const stats = isBrand ? [
    { label: "Requests Made", value: analytics.requestsCount, icon: FileText, color: "text-indigo-400" },
    { label: "Active Deals", value: (analytics as any).activeDeals, icon: Zap, color: "text-emerald-400" },
    { label: "Total Committed", value: `$${(analytics as any).totalSpent.toLocaleString()}`, icon: DollarSign, color: "text-purple-400" },
    { label: "Completed", value: (analytics as any).completedDeals, icon: Award, color: "text-amber-400" },
  ] : [
    { label: "Profile Views", value: (analytics as any).viewCount, icon: Eye, color: "text-indigo-400" },
    { label: "Talent Yield", value: `$${(analytics as any).totalEarnings.toLocaleString()}`, icon: DollarSign, color: "text-emerald-400" },
    { label: "Engagements", value: (analytics as any).requestsCount, icon: MessageSquare, color: "text-purple-400" },
    { label: "Success Rate", value: `${(analytics as any).acceptanceRate}%`, icon: Award, color: "text-amber-400" },
  ];

  return (
    <div className="pt-32 pb-20 min-h-screen bg-slate-950">
      <div className="max-w-7xl mx-auto px-6">
        {/* Profile Header Card */}
        <div className="luxury-card mb-8 md:mb-12 flex flex-col items-center gap-8 md:gap-10 p-6 md:p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 md:p-12 opacity-5 pointer-events-none">
             <Crown className="w-32 h-32 md:w-64 md:h-64" />
          </div>

          <div className="flex flex-col md:flex-row items-center gap-8 md:gap-10 w-full relative z-10">
            <div className="relative shrink-0">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-[2rem] md:rounded-[2.5rem] overflow-hidden border-4 border-white/5 shadow-2xl relative z-10">
                <img 
                  src={profile.photoURL || `https://ui-avatars.com/api/?name=${profile.displayName}&background=0D0D0D&color=fff`} 
                  className="w-full h-full object-cover" 
                  alt="Avatar" 
                  referrerPolicy="no-referrer"
                />
              </div>
              {profile.verified && (
                <div className="absolute -bottom-1 -right-1 md:-bottom-2 md:-right-2 w-8 h-8 md:w-10 md:h-10 bg-indigo-600 rounded-xl md:rounded-2xl flex items-center justify-center border-4 border-slate-900 z-20 shadow-lg">
                   <ShieldCheck className="w-4 h-4 md:w-5 md:h-5 text-white" />
                </div>
              )}
            </div>

            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 mb-4">
                 <h1 className="text-2xl md:text-4xl font-black text-white uppercase tracking-tight">{profile.displayName || profile.fullName}</h1>
                 <span className="inline-block px-4 py-1.5 glassmatic-light border border-white/10 rounded-full micro-label !text-slate-300 self-center md:self-auto">
                   {profile.role}
                 </span>
              </div>
              <p className="text-slate-500 max-w-2xl mb-6 md:mb-8 font-medium leading-relaxed text-sm md:text-base">
                {profile.bio || "Crafting world-class digital experiences. Open for high-impact collaborations."}
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-3">
                <button className="btn-primary !px-6 md:!px-8 !py-2.5 !text-xs md:!text-sm">Edit Presence</button>
                <button className="btn-secondary !px-6 md:!px-8 !py-2.5 !text-xs md:!text-sm">Public URL</button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glassmatic rounded-3xl p-8 border border-white/5 hover:border-white/10 transition-all group"
            >
              <div className="flex justify-between items-start mb-6">
                <div className={`p-3 rounded-2xl bg-slate-950 border border-white/5 ${stat.color} group-hover:scale-110 transition-transform`}>
                   <stat.icon className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-1 text-emerald-400 font-bold text-xs">
                   <TrendingUp className="w-3 h-3" /> +12%
                </div>
              </div>
              <p className="text-3xl font-black text-white mb-1">{stat.value}</p>
              <p className="micro-label">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Main Content Areas */}
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            {/* Performance Chart for Creators / Brand Spend Chart */}
            <div className="glassmatic rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 border border-white/5 bg-white/[0.01]">
                <div className="flex items-center justify-between mb-8 md:mb-10">
                   <div>
                     <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">Performance Vector</h2>
                     <p className="text-[10px] font-bold text-slate-500 mt-1 uppercase tracking-widest">{isBrand ? "Investment Flow" : "Attention Trend"}</p>
                   </div>
                   <BarChart3 className="w-5 h-5 text-indigo-400" />
                </div>
                
                <div className="h-[200px] md:h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={(analytics as any).performanceData || [
                      {name: 'Jan', value: 100}, {name: 'Feb', value: 200}, {name: 'Mar', value: 150}, {name: 'Apr', value: 300}
                    ]}>
                       <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                             <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                          </linearGradient>
                       </defs>
                       <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#ffffff20', fontSize: 10}} />
                       <Tooltip contentStyle={{backgroundColor: '#000', border: '1px solid #ffffff10', borderRadius: '12px'}} />
                       <Area type="monotone" dataKey="value" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
            </div>

            <div className="glassmatic rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 border border-white/5">
              <div className="flex items-center justify-between mb-8 md:mb-10">
                 <div>
                   <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">Active Proposals</h2>
                   <p className="text-[10px] font-bold text-slate-500 mt-1 uppercase tracking-widest">{isBrand ? "Incoming Selection Queue" : "Your Deployed Bids"}</p>
                 </div>
              </div>
              
              <div className="space-y-4 md:space-y-8">
                {proposals.filter(p => isBrand ? p.status !== 'pending_admin' : true).map(prop => (
                  <ProposalAgreementCard 
                    key={prop.id}
                    proposal={prop}
                    isClient={isBrand}
                    onAccept={(id) => handleProposalAction(id, 'accepted')}
                    onReject={(id) => handleProposalAction(id, 'rejected')}
                    isSubmitting={isSubmitting}
                  />
                ))}
                
                {proposals.length === 0 && (
                  <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-3xl">
                     <Zap className="w-12 h-12 text-slate-800 mx-auto mb-4" />
                     <p className="text-slate-500 font-medium italic">No proposals in queue.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="glassmatic rounded-[2.5rem] p-6 md:p-10 border border-white/5">
              <div className="flex items-center justify-between mb-8 md:mb-10">
                 <div>
                   <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">Recent Interactions</h2>
                   <p className="text-[10px] font-bold text-slate-500 mt-1 uppercase tracking-widest">{isBrand ? "Requirements Outbound" : "Incoming Match Signals"}</p>
                 </div>
              </div>
              
              <div className="space-y-4">
                {requirements.slice(0, 3).map(req => (
                  <div key={req.id} className="p-6 bg-slate-900/50 rounded-2xl border border-white/5 flex items-center justify-between hover:bg-white/5 transition-colors group">
                     <div className="flex items-center gap-6">
                        <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                           <FileText className="w-5 h-5" />
                        </div>
                        <div>
                           <h4 className="font-bold text-white text-sm">{req.title}</h4>
                           <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mt-1">{req.status} • {req.budgetRange}</p>
                        </div>
                     </div>
                     <button className="p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowRight className="w-4 h-4 text-white" />
                     </button>
                  </div>
                ))}
                
                {requirements.length === 0 && (
                  <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-3xl">
                     <Zap className="w-12 h-12 text-slate-800 mx-auto mb-4" />
                     <p className="text-slate-500 font-medium italic">No interactive data available.</p>
                     <Link to="/directory" className="text-indigo-400 text-sm font-bold mt-4 inline-block hover:underline">Explore Marketplace</Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-8">
            <div className="glassmatic rounded-[2.5rem] p-6 md:p-10 border border-white/5 mb-8">
               <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-black text-white uppercase tracking-tight">Identity Audit</h2>
                  {profile.verificationStatus === 'approved' ? (
                    <ShieldCheck className="w-5 h-5 text-indigo-400" />
                  ) : (
                    <Clock className="w-5 h-5 text-slate-500" />
                  )}
               </div>
               
               <div className="space-y-6">
                  <div className="flex flex-col gap-4">
                     <div className="flex justify-between items-end">
                        <p className="micro-label uppercase font-black">Trust Index</p>
                        <p className="text-2xl font-black text-white">{profile.trustScore || 50}<span className="text-[10px] text-slate-500 ml-1">INDEX</span></p>
                     </div>
                     <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${profile.trustScore || 50}%` }}
                          className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                        />
                     </div>
                  </div>

                  <div className="p-6 bg-slate-900/50 rounded-2xl border border-white/5 space-y-4">
                     <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Status</span>
                        <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                          profile.verificationStatus === 'approved' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-400/20' :
                          profile.verificationStatus === 'pending' ? 'bg-amber-500/10 text-amber-500 border border-amber-400/20' :
                          'bg-white/5 text-white/40 border border-white/10'
                        }`}>
                          {profile.verificationStatus || 'not_requested'}
                        </span>
                     </div>
                     
                     <p className="text-[11px] text-slate-500 font-medium leading-relaxed italic">
                        {profile.verificationStatus === 'approved' 
                          ? "Your identity cluster is fully authorized. elite badge active."
                          : profile.verificationStatus === 'pending'
                          ? "Current state: Audit in progress. Our systems are analyzing your telemetry."
                          : "Begin your technical identity audit to unlock higher tier projects and trust index scores."
                        }
                     </p>

                     {(profile.verificationStatus === 'not_requested' || profile.verificationStatus === 'rejected') && (
                       <button 
                         onClick={async () => {
                           setIsSubmitting(true);
                           await updateDoc(doc(db, "users", profile.uid), {
                             verificationStatus: 'pending',
                             updatedAt: serverTimestamp()
                           });
                           setIsSubmitting(false);
                         }}
                         disabled={isSubmitting}
                         className="w-full py-3 bg-white text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-400 transition-all duration-500"
                       >
                         Request Identity Audit
                       </button>
                     )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className={`p-4 rounded-2xl border transition-all ${profile.idVerified ? 'bg-indigo-500/5 border-indigo-500/20' : 'bg-white/[0.02] border-white/5'}`}>
                        <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-1">ID Audit</p>
                        <p className={`text-[10px] font-black ${profile.idVerified ? 'text-indigo-400' : 'text-white/40'}`}>{profile.idVerified ? 'COMPLETED' : 'PENDING'}</p>
                     </div>
                     <div className={`p-4 rounded-2xl border transition-all ${profile.portfolioVerified ? 'bg-indigo-500/5 border-indigo-500/20' : 'bg-white/[0.02] border-white/5'}`}>
                        <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-1">Repo Audit</p>
                        <p className={`text-[10px] font-black ${profile.portfolioVerified ? 'text-indigo-400' : 'text-white/40'}`}>{profile.portfolioVerified ? 'COMPLETED' : 'PENDING'}</p>
                     </div>
                  </div>
               </div>
            </div>

            <div className="glassmatic rounded-[2.5rem] p-6 md:p-10 border border-white/5">
               <h2 className="text-xl font-black text-white uppercase tracking-tight mb-8">Asset Inventory</h2>
               <div className="space-y-4">
                  {[
                    { n: 'Portfolio Reel 2026', t: 'Video', s: '42MB' },
                    { n: 'Technical Architecture', t: 'PDF', s: '1.2MB' },
                    { n: 'Brand Identity v2', t: 'AI/PDF', s: '28MB' }
                  ].map(asset => (
                    <div key={asset.n} className="flex items-center gap-4 p-4 hover:bg-white/5 rounded-2xl transition-colors cursor-pointer group">
                       <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                          <FileText className="w-5 h-5 text-slate-500 group-hover:text-white" />
                       </div>
                       <div className="flex-1">
                          <p className="text-sm font-bold text-white truncate">{asset.n}</p>
                          <p className="micro-label opacity-60 uppercase">{asset.t} • {asset.s}</p>
                       </div>
                    </div>
                  ))}
                  <button className="w-full py-4 border-2 border-dashed border-white/5 rounded-2xl micro-label hover:border-white/20 hover:text-white transition-all mt-4">+ Upload Asset</button>
               </div>
            </div>

            {isBrand ? (
              <div className="glassmatic rounded-[2.5rem] p-10 border border-white/10 bg-gradient-to-br from-indigo-500/20 to-purple-500/20">
                 <h3 className="text-lg font-black text-white uppercase tracking-tight mb-4">Partner Velocity</h3>
                 <p className="text-xs text-white/50 mb-6 font-medium">Your projects are currently matching 40% faster than the network average.</p>
                 <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden mb-2">
                    <div className="h-full w-[70%] bg-white rounded-full shadow-[0_0_10px_white]" />
                 </div>
                 <p className="text-[9px] font-black text-white uppercase tracking-widest text-right">Optimal Pipeline</p>
              </div>
            ) : (
              <div className="luxury-card !p-8 bg-indigo-600 relative overflow-hidden group cursor-pointer">
                 <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 group-hover:scale-110 transition-transform duration-700" />
                 <div className="relative z-10">
                    <h3 className="text-xl font-black text-white mb-4 leading-tight uppercase tracking-tight italic">Scale Your <br />Reach Today.</h3>
                    <p className="text-indigo-100/70 text-sm mb-6 font-medium">Get featured in our weekly spotlight reaching 500+ premium brands.</p>
                    <div className="flex items-center gap-2 text-white font-bold text-xs uppercase tracking-widest">
                       Learn More <ArrowRight className="w-4 h-4 translate-x-0 group-hover:translate-x-2 transition-transform" />
                    </div>
                 </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
