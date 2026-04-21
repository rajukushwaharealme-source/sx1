import { motion, useScroll, useTransform, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import { 
  ArrowRight, Star, ShieldCheck, Zap, Crown, Users, 
  Sparkles, Globe, Target, Shield, CheckCircle,
  Lock, MessageSquare, X, Send, Mail
} from "lucide-react";
import { useRef, useEffect, useState } from "react";
import React from "react";
import { collection, query, where, limit, onSnapshot, doc, getDoc, addDoc, serverTimestamp, getCountFromServer } from "firebase/firestore";
import { db } from "../lib/firebase";
import { UserProfile } from "../types";
import { useAuth } from "../contexts/AuthContext";
import LeadForm from "../components/conversion/LeadForm";
import ExitIntentPopup from "../components/conversion/ExitIntentPopup";

export default function LandingPage() {
  const { user, profile } = useAuth();
  const [featuredTalent, setFeaturedTalent] = useState<UserProfile[]>([]);
  const [curatedLimit, setCuratedLimit] = useState(3);
  const [totalWorkers, setTotalWorkers] = useState(0);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactMessage, setContactMessage] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    // Fetch settings
    const fetchSettings = async () => {
      try {
        console.log("Fetching global settings from Firestore...");
        const docSnap = await getDoc(doc(db, "settings", "global"));
        if (docSnap.exists()) {
          console.log("Settings loaded successfully:", docSnap.data());
          setCuratedLimit(docSnap.data().curatedTalentLimit || 3);
        } else {
          console.warn("Global settings document does not exist. Using defaults.");
        }
      } catch (err) {
        console.error("CRITICAL: Settings fetch failed:", err);
        if (err && typeof err === 'object' && 'code' in err) {
           console.error("Firestore Error Code:", (err as any).code);
        }
      }
    };
    fetchSettings();
  }, []);

  useEffect(() => {
    const fetchTotalCount = async () => {
      try {
        const q = query(collection(db, "users"), where("onboarded", "==", true));
        const snapshot = await getCountFromServer(q);
        setTotalWorkers(snapshot.data().count);
      } catch (err) {
        console.error("Count fetch error:", err);
      }
    };
    fetchTotalCount();
  }, []);

  useEffect(() => {
    const q = query(
      collection(db, "users"),
      where("isFeatured", "==", true),
      where("visible", "==", true),
      where("onboarded", "==", true),
      limit(curatedLimit + 1)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as UserProfile));
      setFeaturedTalent(data);
    });

    return unsubscribe;
  }, [curatedLimit]);

  const displayedTalent = featuredTalent.slice(0, curatedLimit);
  const hasMoreTalent = featuredTalent.length > curatedLimit;

  const handleContactAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    try {
      await addDoc(collection(db, "leads"), {
        type: "talent_request",
        email: user?.email || contactEmail,
        message: contactMessage,
        userId: user?.uid || "anonymous",
        status: "new",
        source: "landing_curated_lock",
        createdAt: serverTimestamp()
      });
      setSendSuccess(true);
      setContactMessage("");
      setTimeout(() => {
        setIsContactModalOpen(false);
        setSendSuccess(false);
      }, 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const heroY = useTransform(scrollYProgress, [0, 0.2], [0, -50]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);

  return (
    <div className="flex flex-col min-h-screen relative" ref={containerRef}>
      <div className="atmosphere" />
      
      {/* Hero Section */}
      <section className="relative min-h-[110vh] flex items-center justify-center pt-32 overflow-hidden px-6">
        <motion.div 
          style={{ y: heroY, opacity: heroOpacity }}
          className="max-w-7xl mx-auto w-full text-center relative z-10"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full glassmatic-card !p-2 !rounded-full border-white/10 mb-12 animate-float">
               <div className="bg-emerald-500 w-2 h-2 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
               <span className="text-[10px] font-black tracking-[0.3em] uppercase text-white/60 pr-4">Global Network Active</span>
            </div>
            
            <h1 className="text-[12vw] sm:text-[10vw] lg:text-[8vw] font-black leading-[0.9] tracking-[-0.05em] mb-6 md:mb-8 uppercase">
              <span className="block text-white">Hire Top Talent.</span>
              <span className="block gradient-text-accent italic text-glow text-right">Get Work Done.</span>
            </h1>
            
            <h2 className="text-xl md:text-3xl text-white font-bold mb-6 md:mb-8 tracking-tight">
              The simplest way to scale your <span className="text-indigo-400">creative and technical teams.</span>
            </h2>

            <p className="text-base md:text-lg lg:text-xl text-slate-400 max-w-2xl mx-auto mb-10 md:mb-16 leading-relaxed font-medium tracking-tight px-4 md:px-0">
              Find verified designers, developers, and creators to build your vision. Shravion<span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent italic">X</span> is the professional marketplace where brands hire the best, and experts find high-value work.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
              <Link to="/hire" className="luxury-button w-full sm:w-auto !py-5 !px-12 !text-lg !rounded-2xl group shadow-2xl">
                  Hire Talent <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
              </Link>
              <Link to="/join-as-creator" className="luxury-button-secondary w-full sm:w-auto !py-5 !px-12 !text-lg !rounded-2xl text-white/60 hover:text-white">
                  Join as Creator
              </Link>
            </div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-12 flex flex-col items-center gap-4"
            >
              <div className="flex items-center gap-6 text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em]">
                <span className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  Limited Onboarding Slots
                </span>
                <span className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  Fast Response Guaranteed
                </span>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Backdrop Visual */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full -z-10 opacity-30">
           <div className="absolute top-[20%] left-[10%] w-[40%] h-[40%] bg-indigo-500/20 blur-[120px] rounded-full" />
           <div className="absolute bottom-[20%] right-[10%] w-[30%] h-[30%] bg-purple-500/20 blur-[120px] rounded-full" />
        </div>
      </section>

      {/* Strategic Partners */}
      <section className="py-12 md:py-20 border-y border-white/[0.03] bg-black/20">
        <div className="max-w-7xl mx-auto px-6">
          <p className="micro-label text-center mb-12 opacity-40">Fueling Modern Industry Leaders</p>
          <div className="flex flex-wrap justify-center gap-8 md:gap-x-24 md:gap-y-12 grayscale opacity-30 hover:grayscale-0 hover:opacity-100 transition-all duration-1000 uppercase tracking-tighter">
            {['Vantage Corp', 'Quantum Systems', 'Nexus Global', 'Orion Group', 'Stark Industries', 'Phoenix Capital'].map(brand => (
              <span key={brand} className="text-xl md:text-2xl font-black italic">
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Core Capability Grid */}
      <section className="pt-20 pb-10 md:pt-40 md:pb-20 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16 md:mb-24 flex flex-col md:flex-row md:items-end justify-between gap-12 text-center md:text-left">
            <div className="max-w-2xl mx-auto md:mx-0">
               <span className="micro-label mb-6 block text-indigo-400">Curated Elite Network</span>
               <h2 className="text-4xl sm:text-5xl lg:text-7xl font-black tracking-tight leading-none mb-8">
                 Strategic Force <br />
                 <span className="text-white/20">Hand-Picked Squad.</span>
               </h2>
               <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-10">Only the top {curatedLimit} specialists are currently visible for immediate deployment.</p>
               
               <Link to="/directory" className="inline-flex items-center gap-6 group bg-white/5 border border-white/10 px-8 py-5 rounded-[2rem] hover:bg-white/10 transition-all">
                  <div className="flex -space-x-4">
                     {[1, 2, 3].map(i => (
                       <img key={i} src={`https://picsum.photos/seed/face-${i}/100/100`} className="w-10 h-10 rounded-full border-2 border-slate-900 object-cover" alt="" referrerPolicy="no-referrer" />
                     ))}
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-white italic tracking-tighter uppercase leading-none mb-1">Browse Full Network</h4>
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                       <Users className="w-3 h-3" />
                       Joined Professionals: {totalWorkers || '...'} Active Units
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center group-hover:scale-110 transition-transform">
                     <ArrowRight className="w-5 h-5" />
                  </div>
               </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {displayedTalent.length > 0 ? displayedTalent.map((talent, i) => (
              <motion.div 
                key={talent.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`glassmatic-card group p-0 overflow-hidden relative ${talent.isPremium ? 'border-amber-500/20 shadow-[0_0_40px_rgba(245,158,11,0.05)]' : ''}`}
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                   <img 
                    src={talent.photoURL || `https://picsum.photos/seed/talent-${i}/800/1000`} 
                    className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-110 grayscale hover:grayscale-0 opacity-80 group-hover:opacity-100"
                    alt={talent.displayName}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                   />
                   <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                   <div className="absolute bottom-10 left-10 right-10">
                      <div className="flex items-center gap-2 mb-4">
                        {talent.isPremium ? (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500 rounded-full">
                            <Crown className="w-3 h-3 text-black fill-black" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-black">Elite Premium</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full border border-white/10 backdrop-blur-md">
                            <Sparkles className="w-3 h-3 text-white" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-white">Verified Tier 1</span>
                          </div>
                        )}
                      </div>
                      <h3 className="text-3xl font-black text-white leading-none mb-2 italic uppercase tracking-tighter">{talent.displayName}</h3>
                      <p className="text-[11px] font-bold text-white/50 uppercase tracking-widest">{talent.role} / Match Factor 98%</p>
                   </div>
                </div>
                <div className="p-10 flex justify-between items-center border-t border-white/5 bg-black/40">
                   <div className="flex gap-2">
                      {talent.skills?.slice(0, 2).map(skill => (
                        <span key={skill} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-black uppercase tracking-widest">{skill}</span>
                      ))}
                   </div>
                   <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-white fill-white" />
                      <span className="text-xs font-black">5.0</span>
                   </div>
                </div>
                <Link 
                  to="/directory" 
                  className="absolute inset-0 z-20"
                  aria-label={`View ${talent.displayName}`}
                />
              </motion.div>
            )) : (
              // Fallback placeholders
              [1, 2, 3].map((_, i) => (
                <div key={i} className="glassmatic-card aspect-[3/4] animate-pulse bg-white/5" />
              ))
            )}

            {/* Locked Show More Button */}
            {(hasMoreTalent || (featuredTalent.length === 0 && !displayedTalent.length)) && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                onClick={() => setIsContactModalOpen(true)}
                className="glassmatic-card group p-0 overflow-hidden relative cursor-pointer border-dashed border-white/10 hover:border-indigo-500/30 transition-all min-h-[400px] flex flex-col items-center justify-center bg-indigo-500/[0.02]"
              >
                <div className="flex flex-col items-center gap-6 p-12 text-center">
                   <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4 relative">
                      <Lock className="w-8 h-8 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                      <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                   </div>
                   <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Personnel Restricted</h3>
                   <p className="text-xs font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                      More top-tier talent metadata is restricted to verified enterprise partners.
                   </p>
                   <div className="px-6 py-3 bg-white text-black rounded-xl font-black text-[10px] uppercase tracking-widest group-hover:scale-110 transition-transform shadow-xl">
                      Unlock Full Access
                   </div>
                </div>
                <div className="absolute inset-0 opacity-5 -z-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
              </motion.div>
            )}
          </div>
        </div>

        {/* Contact Admin Modal */}
        <AnimatePresence>
          {isContactModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-3xl bg-black/60">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="w-full max-w-xl glassmatic-card !p-12 !rounded-[3.5rem] border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.5)]"
              >
                 <div className="flex items-center justify-between mb-12">
                    <div>
                       <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter mb-1">Access Protocol</h3>
                       <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Restricted Talent Network</p>
                    </div>
                    <button onClick={() => setIsContactModalOpen(false)} className="p-4 hover:bg-white/5 rounded-full transition-all">
                       <X className="w-6 h-6 text-slate-500" />
                    </button>
                 </div>

                 {sendSuccess ? (
                   <div className="py-20 text-center animate-in zoom-in duration-500">
                      <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-8">
                         <CheckCircle className="w-10 h-10 text-emerald-500" />
                      </div>
                      <h4 className="text-2xl font-black text-white uppercase tracking-tighter mb-4">Transmission Sent</h4>
                      <p className="text-sm font-medium text-slate-500 uppercase tracking-widest">Admin units will review and initialize contact.</p>
                   </div>
                 ) : (
                   <form onSubmit={handleContactAdmin} className="space-y-8">
                      {!user && (
                        <div>
                           <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 block">Intelligence Node (Email)</label>
                           <div className="relative">
                              <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                              <input 
                                type="email"
                                required
                                value={contactEmail}
                                onChange={(e) => setContactEmail(e.target.value)}
                                className="premium-input !pl-16 uppercase tracking-widest text-sm font-black"
                                placeholder="CLIENT@DOMAIN.COM"
                              />
                           </div>
                        </div>
                      )}

                      <div>
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 block">Requirement Specification</label>
                         <textarea 
                           required
                           value={contactMessage}
                           onChange={(e) => setContactMessage(e.target.value)}
                           className="premium-input min-h-[150px] py-6 resize-none italic font-medium"
                           placeholder="Describe the specialized talent requirements or project scope..."
                         />
                      </div>

                      <div className="pt-4 flex gap-4">
                         <button 
                           type="submit"
                           disabled={isSending}
                           className="flex-1 py-5 bg-white text-slate-950 rounded-2xl font-black text-xs uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-95 shadow-2xl flex items-center justify-center gap-3"
                         >
                            <Send className="w-5 h-5" />
                            Initialize Protocol
                         </button>
                      </div>
                   </form>
                 )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </section>

      {/* Methodology Section */}
      <section className="pt-10 pb-16 md:pt-16 md:pb-24 bg-zinc-950/40 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-20 lg:gap-32 items-center">
            <div className="space-y-12 md:space-y-16">
               <motion.div
                 initial={{ opacity: 0, x: -50 }}
                 whileInView={{ opacity: 1, x: 0 }}
                 viewport={{ once: true }}
               >
                 <span className="micro-label mb-6 md:mb-8 block">Project Infrastructure</span>
                 <h3 className="text-4xl sm:text-5xl lg:text-7xl font-black tracking-tight leading-none mb-8 md:mb-10">
                   Built for <br />
                   <span className="text-glow">Results.</span>
                 </h3>
                 <p className="text-lg md:text-xl text-slate-400 font-light leading-relaxed max-w-xl">
                   We are more than just a job board. We manage the entire process—from vetting top experts to ensuring your project is delivered on time. Every creator and developer in our network is hand-selected and verified to guarantee high-quality results for your business.
                 </p>
               </motion.div>

               <div className="grid grid-cols-2 gap-12">
                  {[
                    { icon: ShieldCheck, label: "Identity Vetted", color: "emerald" },
                    { icon: Globe, label: "Global Reach", color: "indigo" },
                    { icon: Target, label: "Precision Matching", color: "purple" },
                    { icon: Zap, label: "Rapid Deployment", color: "amber" }
                  ].map((item, i) => (
                    <div key={i} className="space-y-4 group">
                       <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                          <item.icon className="w-6 h-6 text-white" />
                       </div>
                       <p className="text-[11px] font-black uppercase tracking-widest text-white/40 group-hover:text-white transition-colors">{item.label}</p>
                    </div>
                  ))}
               </div>
            </div>

            <div className="relative mt-20 lg:mt-0">
               <div className="glassmatic-card p-8 md:p-12 border-white/10 relative z-10">
                  <div className="space-y-8 md:space-y-10">
                     {[
                       { v: "500+", l: "Vetted Intelligence", icon: Users },
                       { v: "100+", l: "Enterprise Partners", icon: Crown },
                       { v: "1,000+", l: "Milestones Achieved", icon: Zap }
                     ].map((stat, i) => (
                       <div key={i} className="border-b border-white/5 pb-8 md:pb-10 last:border-0 last:pb-0 group">
                          <div className="flex items-center gap-4 mb-2">
                            <stat.icon className="w-5 h-5 text-indigo-400" />
                            <p className="text-4xl md:text-6xl font-black text-white tracking-tighter group-hover:text-indigo-400 transition-colors">{stat.v}</p>
                          </div>
                          <p className="micro-label text-slate-500 uppercase tracking-widest">{stat.l}</p>
                       </div>
                     ))}
                  </div>
               </div>
               
               {/* Trust Badges */}
               <div className="mt-12 flex flex-wrap justify-center lg:justify-start gap-8 opacity-40">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Verified Talent</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Secure Deals</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Guaranteed Quality</span>
                  </div>
               </div>

               {/* Decorative background glow */}
               <div className="absolute -inset-20 bg-indigo-600/10 blur-[120px] rounded-full animate-pulse -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Quick Lead Capture Section */}
      <section className="py-16 md:py-24 bg-slate-900/20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.05),transparent_70%)] pointer-events-none" />
        <div className="max-w-4xl mx-auto px-6 relative z-10">
           <div className="text-center mb-16 md:mb-24">
              <span className="micro-label mb-4 block text-indigo-500 font-black">Direct Access</span>
              <h2 className="text-5xl sm:text-6xl lg:text-8xl font-black tracking-tighter leading-none mb-8 uppercase italic italic">Ready to <span className="text-white/20">Scale?</span></h2>
              <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px] italic">Tell us about your mission. Our team will handle the rest.</p>
           </div>
           <LeadForm />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-32 border-t border-white/5 bg-black">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-4 gap-20">
          <div className="lg:col-span-2 space-y-10">
            <Link to="/" className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white text-black rounded-xl flex items-center justify-center">
                <Crown className="w-7 h-7" />
              </div>
              <span className="text-3xl font-black tracking-tighter uppercase">
                Shravion<span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent italic">X</span>
              </span>
            </Link>
            <p className="text-slate-500 max-w-md text-lg font-light leading-relaxed">
              The premier agency for elite creative and technical execution. Built for ambitious enterprises, scaled by world-class professionals.
            </p>
          </div>
          
          <div className="space-y-8">
            <h4 className="micro-label text-white">System</h4>
            <nav className="flex flex-col gap-4">
              {['Directory', 'Methodology', 'Enterprise', 'Careers'].map(item => (
                <Link key={item} to={`/${item.toLowerCase()}`} className="text-sm text-slate-400 hover:text-white transition-colors">{item}</Link>
              ))}
            </nav>
          </div>

          <div className="space-y-8">
            <h4 className="micro-label text-white">Connect</h4>
            <nav className="flex flex-col gap-4">
              {['Twitter', 'LinkedIn', 'Instagram', 'Contact'].map(item => (
                <span key={item} className="text-sm text-slate-400 hover:text-white transition-colors cursor-pointer">{item}</span>
              ))}
            </nav>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 pt-32 mt-32 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">© 2026 ShravionX. High Performance only.</span>
           <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-slate-400">
              <span className="hover:text-white cursor-pointer transition-colors">Privacy</span>
              <span className="hover:text-white cursor-pointer transition-colors">Security</span>
              <span className="hover:text-white cursor-pointer transition-colors">Terms</span>
           </div>
        </div>
      </footer>
      <ExitIntentPopup />
    </div>
  );
}

