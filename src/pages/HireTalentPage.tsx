import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { db } from "../lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, Sparkles, Briefcase, Code, Palette, 
  Video, BarChart, Plus, ArrowRight, Target, 
  DollarSign, Clock, Mail, MessageSquare, 
  ShieldCheck, CheckCircle2, Building, Zap,
  Globe, Smartphone, Camera, Megaphone, HelpCircle,
  CreditCard, Award, Send
} from "lucide-react";
import { HiringInquiry } from "../types";

const TALENT_TYPES = [
  { id: "content_creator", label: "Creator", desc: "Influencers & UGC", icon: Sparkles, color: "text-purple-400", bg: "bg-purple-500/10" },
  { id: "developer", label: "Developer", desc: "Apps & Web", icon: Code, color: "text-indigo-400", bg: "bg-indigo-500/10" },
  { id: "designer", label: "Designer", desc: "UI/UX & Graphics", icon: Palette, color: "text-pink-400", bg: "bg-pink-500/10" },
  { id: "video_editor", label: "Editor", desc: "Shorts & YouTube", icon: Video, color: "text-rose-400", bg: "bg-rose-500/10" },
  { id: "marketer", label: "Marketer", desc: "Ads & Strategy", icon: Megaphone, color: "text-emerald-400", bg: "bg-emerald-500/10" },
  { id: "freelancer", label: "Freelancer", desc: "Misc Services", icon: Briefcase, color: "text-amber-400", bg: "bg-amber-500/10" },
  { id: "other", label: "Other", desc: "Custom Request", icon: Plus, color: "text-slate-400", bg: "bg-slate-500/10" },
];

export default function HireTalentPage() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [step, setStep] = useState(1);
  
  const [formData, setFormData] = useState({
    fullName: profile?.fullName || "",
    email: profile?.email || "",
    companyName: "",
    talentType: "content_creator" as HiringInquiry["talentType"],
    serviceCategory: "",
    projectTitle: "",
    projectSummary: "",
    projectDescription: "",
    budgetType: "fixed" as "fixed" | "range",
    minBudget: 0,
    maxBudget: 0,
    currency: "USD" as "INR" | "USD",
    timeline: "",
    experienceLevel: "intermediate" as HiringInquiry["experienceLevel"],
    contactMethod: "platform" as HiringInquiry["contactMethod"],
    additionalNotes: ""
  });

  const nextStep = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setStep(prev => prev + 1);
  };

  const prevStep = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setStep(prev => prev - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const inquiryData = {
        fullName: formData.fullName,
        email: formData.email,
        companyName: formData.companyName,
        talentType: formData.talentType,
        serviceCategory: formData.serviceCategory,
        projectTitle: formData.projectTitle,
        projectSummary: formData.projectSummary,
        projectDescription: formData.projectDescription,
        budget: {
          min: formData.minBudget,
          max: formData.maxBudget || formData.minBudget,
          currency: formData.currency,
          type: formData.budgetType
        },
        timeline: formData.timeline,
        experienceLevel: formData.experienceLevel,
        contactMethod: formData.contactMethod,
        additionalNotes: formData.additionalNotes,
        status: "new",
        clientId: user?.uid || null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await addDoc(collection(db, "hiringInquiries"), inquiryData);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error("Error submitting request:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen pt-32 pb-12 px-4 bg-[#0a0a0a] flex items-center justify-center">
        <div className="max-w-2xl w-full text-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-32 h-32 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-10 relative"
          >
            <CheckCircle2 className="w-16 h-16 text-emerald-500" />
            <motion.div 
               animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
               transition={{ repeat: Infinity, duration: 2 }}
               className="absolute inset-0 bg-emerald-500/10 rounded-full"
            />
          </motion.div>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-5xl font-black text-white uppercase tracking-tighter mb-6 italic"
          >
            Request Received
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-xl mb-12 max-w-lg mx-auto"
          >
            Our project managers will review your requirements and get back to you within 24 hours.
          </motion.p>
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            onClick={() => window.location.href = "/"}
            className="px-12 py-5 bg-white text-black font-black uppercase tracking-[0.2em] text-sm rounded-2xl hover:bg-indigo-400 hover:text-white transition-all transform hover:scale-105 active:scale-95"
          >
            Back to Home
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-32 px-4 bg-[#0a0a0a]">
      {/* Background Glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
         <div className="absolute top-[10%] left-[10%] w-[600px] h-[600px] bg-indigo-500/5 blur-[150px] rounded-full" />
         <div className="absolute bottom-[10%] right-[10%] w-[600px] h-[600px] bg-purple-500/5 blur-[150px] rounded-full" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-20">
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-8"
          >
            <Target className="w-4 h-4 text-indigo-400" />
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Matchmaking Portal</span>
          </motion.div>
          
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-8xl font-black text-white uppercase tracking-tighter mb-8 leading-[0.85]"
          >
            Hire World-Class<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 italic">Project Talent</span>
          </motion.h1>
          
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto text-slate-400 text-lg md:text-2xl font-medium"
          >
            Scale your brand with top-tier professionals. Tell us about your vision, and we’ll find your perfect match.
          </motion.p>
        </div>

        {/* Form Container */}
        <div className="max-w-4xl mx-auto">
          {/* Progress Indicator */}
          <div className="flex items-center justify-center gap-4 mb-12">
            {[1, 2, 3].map(i => (
              <div 
                key={i}
                className={`h-1.5 w-12 rounded-full transition-all duration-500 ${
                  step >= i ? "bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" : "bg-white/10"
                }`}
              />
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-12">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -20, opacity: 0 }}
                  className="space-y-8"
                >
                  <div className="bg-slate-900/50 border border-white/10 rounded-[3rem] p-10 md:p-16 backdrop-blur-2xl shadow-2xl">
                    <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-12 flex items-center gap-4 italic italic">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 not-italic">01</div>
                      Identity & Role
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Full Name *</label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. John Doe"
                          className="w-full px-8 py-5 bg-white/[0.03] border border-white/5 rounded-2xl text-white placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 transition-all font-medium text-lg"
                          value={formData.fullName}
                          onChange={e => setFormData({...formData, fullName: e.target.value})}
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Work Email *</label>
                        <input
                          required
                          type="email"
                          placeholder="company@email.com"
                          className="w-full px-8 py-5 bg-white/[0.03] border border-white/5 rounded-2xl text-white placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 transition-all font-medium text-lg"
                          value={formData.email}
                          onChange={e => setFormData({...formData, email: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="space-y-6">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2 block">Who are you looking for? *</label>
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                        {TALENT_TYPES.map((type) => {
                          const Icon = type.icon;
                          const isActive = formData.talentType === type.id;
                          return (
                            <button
                              key={type.id}
                              type="button"
                              onClick={() => setFormData({...formData, talentType: type.id as any})}
                              className={`p-4 rounded-[1.5rem] border transition-all text-left flex flex-col gap-3 relative overflow-hidden group ${
                                isActive 
                                  ? 'bg-white text-black border-white shadow-[0_20px_40px_rgba(255,255,255,0.1)]' 
                                  : 'bg-white/[0.02] border-white/5 hover:border-white/10'
                              }`}
                            >
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                                isActive ? 'bg-black text-white' : type.bg + ' ' + type.color
                              }`}>
                                <Icon className="w-5 h-5" />
                              </div>
                              <div className="flex flex-col">
                                <span className={`text-[10px] font-black uppercase tracking-tight leading-none ${isActive ? 'text-black' : 'text-white'}`}>
                                  {type.label}
                                </span>
                                <span className={`text-[8px] font-bold mt-1 uppercase tracking-widest ${isActive ? 'text-black/40' : 'text-slate-600'}`}>
                                  {type.desc}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-16 flex justify-end">
                      <button
                        type="button"
                        onClick={nextStep}
                        className="group flex items-center gap-4 px-12 py-5 bg-white text-black font-black uppercase tracking-widest text-sm rounded-2xl hover:bg-indigo-400 hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-xl shadow-white/5"
                      >
                        Next: Project Details <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -20, opacity: 0 }}
                  className="space-y-8"
                >
                  <div className="bg-slate-900/50 border border-white/10 rounded-[3rem] p-10 md:p-16 backdrop-blur-2xl shadow-2xl">
                    <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-12 flex items-center gap-4 italic italic">
                      <div className="w-12 h-12 rounded-2xl bg-purple-500/20 flex items-center justify-center text-purple-400 not-italic">02</div>
                      Project Scope
                    </h2>

                    <div className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Service Category *</label>
                          <input
                            required
                            type="text"
                            placeholder="e.g. Website Overhaul"
                            className="w-full px-8 py-5 bg-white/[0.03] border border-white/5 rounded-2xl text-white placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 transition-all font-medium text-lg"
                            value={formData.serviceCategory}
                            onChange={e => setFormData({...formData, serviceCategory: e.target.value})}
                          />
                        </div>
                        <div className="space-y-3">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Project Title *</label>
                          <input
                            required
                            type="text"
                            placeholder="e.g. Revamped Brand Identity"
                            className="w-full px-8 py-5 bg-white/[0.03] border border-white/5 rounded-2xl text-white placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 transition-all font-medium text-lg"
                            value={formData.projectTitle}
                            onChange={e => setFormData({...formData, projectTitle: e.target.value})}
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Detailed Project Description *</label>
                        <textarea
                          required
                          rows={6}
                          placeholder="Describe the goals, deliverables, and any technical hurdles..."
                          className="w-full px-8 py-5 bg-white/[0.03] border border-white/5 rounded-[2.5rem] text-white placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 transition-all font-medium text-lg resize-none"
                          value={formData.projectDescription}
                          onChange={e => setFormData({...formData, projectDescription: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="mt-16 flex justify-between">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex items-center gap-4 px-8 py-5 text-slate-500 font-black uppercase tracking-widest text-sm rounded-2xl hover:text-white transition-all"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        onClick={nextStep}
                        className="group flex items-center gap-4 px-12 py-5 bg-white text-black font-black uppercase tracking-widest text-sm rounded-2xl hover:bg-indigo-400 hover:text-white transition-all transform hover:scale-105 active:scale-95"
                      >
                        Next: Logistics <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -20, opacity: 0 }}
                  className="space-y-8"
                >
                  <div className="bg-slate-900/50 border border-white/10 rounded-[3rem] p-10 md:p-16 backdrop-blur-2xl shadow-2xl">
                    <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-12 flex items-center gap-4 italic italic">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 not-italic">03</div>
                      Logistics & Timeline
                    </h2>

                    <div className="space-y-12">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Budget Logic */}
                        <div className="space-y-6">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2 block italic">Budget Orchestration</label>
                          
                          <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5 mb-6">
                            <button
                              type="button"
                              onClick={() => setFormData({...formData, budgetType: "fixed"})}
                              className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                formData.budgetType === "fixed" ? "bg-white text-black" : "text-slate-600 hover:text-slate-400"
                              }`}
                            >
                              Fixed
                            </button>
                            <button
                              type="button"
                              onClick={() => setFormData({...formData, budgetType: "range"})}
                              className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                formData.budgetType === "range" ? "bg-white text-black" : "text-slate-600 hover:text-slate-400"
                              }`}
                            >
                              Range
                            </button>
                          </div>

                          <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Currency</label>
                                <select 
                                   value={formData.currency}
                                   onChange={e => setFormData({...formData, currency: e.target.value as any})}
                                   className="w-full px-4 py-4 bg-white/[0.03] border border-white/5 rounded-xl text-white font-black uppercase tracking-widest text-xs outline-none focus:border-indigo-500"
                                >
                                   <option value="USD">USD ($)</option>
                                   <option value="INR">INR (₹)</option>
                                </select>
                              </div>
                              <div className="space-y-2">
                                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
                                   {formData.budgetType === 'fixed' ? 'Amount' : 'Min'}
                                </label>
                                <input
                                  type="number"
                                  className="w-full px-4 py-4 bg-white/[0.03] border border-white/5 rounded-xl text-white font-black text-lg outline-none focus:border-indigo-500"
                                  value={formData.minBudget || ""}
                                  onChange={e => setFormData({...formData, minBudget: parseInt(e.target.value) || 0})}
                                />
                              </div>
                            </div>
                            {formData.budgetType === 'range' && (
                              <div className="space-y-2">
                                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Max Budget</label>
                                <input
                                  type="number"
                                  className="w-full px-4 py-4 bg-white/[0.03] border border-white/5 rounded-xl text-white font-black text-lg outline-none focus:border-indigo-500"
                                  value={formData.maxBudget || ""}
                                  onChange={e => setFormData({...formData, maxBudget: parseInt(e.target.value) || 0})}
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Experience & Deadline */}
                        <div className="space-y-8">
                          <div className="space-y-3">
                             <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2 block italic">Desired Expertise</label>
                             <div className="grid grid-cols-2 gap-3">
                                {["beginner", "intermediate", "expert", "not_sure"].map(lvl => (
                                  <button
                                    key={lvl}
                                    type="button"
                                    onClick={() => setFormData({...formData, experienceLevel: lvl as any})}
                                    className={`px-4 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                                      formData.experienceLevel === lvl 
                                        ? "bg-white text-black border-white" 
                                        : "bg-white/5 text-slate-500 border-white/10 hover:border-white/20"
                                    }`}
                                  >
                                     {lvl.replace('_', ' ')}
                                  </button>
                                ))}
                             </div>
                          </div>

                          <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2 block italic">Anticipated Deadline</label>
                            <input
                              type="text"
                              placeholder="e.g. 1 Month / Dec 25"
                              className="w-full px-8 py-5 bg-white/[0.03] border border-white/5 rounded-2xl text-white placeholder:text-slate-700 focus:outline-none focus:border-emerald-500 transition-all font-medium text-lg"
                              value={formData.timeline}
                              onChange={e => setFormData({...formData, timeline: e.target.value})}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="p-10 bg-indigo-500/5 border border-indigo-500/10 rounded-[3rem] relative overflow-hidden">
                        <ShieldCheck className="absolute -right-6 -bottom-6 w-40 h-40 text-indigo-500/10" />
                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                           <div>
                              <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">Authenticated Request</h3>
                              <p className="text-slate-400 text-sm max-w-sm">Every hiring request is scrutinized by our senior strategists to ensure maximum talent compatibility.</p>
                           </div>
                           <motion.button
                              disabled={loading}
                              type="submit"
                              className="px-16 py-6 bg-white text-black font-black uppercase tracking-[0.2em] text-sm rounded-full hover:bg-emerald-500 hover:text-white transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 shadow-[0_20px_40px_rgba(255,255,255,0.1)] flex items-center gap-4"
                           >
                              {loading ? "Transmitting..." : "Submit Inquiry"}
                              {!loading && <Send className="w-5 h-5" />}
                           </motion.button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-16 flex justify-start">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex items-center gap-4 px-8 py-5 text-slate-500 font-black uppercase tracking-widest text-sm rounded-2xl hover:text-white transition-all"
                      >
                        Return to Scope
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>

        {/* Trust Badges */}
        <div className="max-w-5xl mx-auto mt-24">
           <div className="text-center mb-12">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-700 italic">Trusted Selection Standards</span>
           </div>
           <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 text-center">
              {[
                { title: "Curated Talent", sub: "Only top 1%", icon: Award },
                { title: "Safe Escrow", sub: "Payment protection", icon: CreditCard },
                { title: "24h Response", sub: "Rapid matching", icon: Clock },
                { title: "Elite Network", sub: "Premium vetted nodes", icon: Globe }
              ].map((b, i) => (
                <div key={i} className="space-y-4">
                   <div className="w-14 h-14 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center mx-auto text-slate-500">
                      <b.icon className="w-6 h-6" />
                   </div>
                   <div>
                      <h4 className="text-xs font-black text-white uppercase tracking-widest italic">{b.title}</h4>
                      <p className="text-[9px] text-slate-600 font-black uppercase tracking-[0.2em] mt-1">{b.sub}</p>
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
}
