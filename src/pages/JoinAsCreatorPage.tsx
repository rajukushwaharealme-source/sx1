import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { db } from "../lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, Sparkles, Code, Palette, Video, 
  Target, Mail, MessageSquare, ShieldCheck, 
  CheckCircle2, Globe, Camera, Megaphone, 
  Briefcase, Instagram, Youtube, Linkedin, 
  Github, Layout, Monitor, Smartphone, 
  Layers, Zap, CreditCard, Clock, MapPin,
  ExternalLink, Send, ArrowRight, User, PlusCircle,
  Award, Heart, Star, Rocket
} from "lucide-react";
import { CreatorApplication } from "../types";

const JOIN_AS_OPTIONS = [
  { id: "content_creator", label: "Content Creator", icon: Sparkles, color: "text-purple-400", bg: "bg-purple-500/10" },
  { id: "instagram_creator", label: "Instagram Creator", icon: Instagram, color: "text-pink-400", bg: "bg-pink-500/10" },
  { id: "youtube_creator", label: "YouTube Creator", icon: Youtube, color: "text-rose-400", bg: "bg-rose-500/10" },
  { id: "ugc_creator", label: "UGC Creator", icon: Camera, color: "text-emerald-400", bg: "bg-emerald-500/10" },
  { id: "video_editor", label: "Video Editor", icon: Video, color: "text-blue-400", bg: "bg-blue-500/10" },
  { id: "graphic_designer", label: "Graphic Designer", icon: Palette, color: "text-orange-400", bg: "bg-orange-500/10" },
  { id: "ui_ux_designer", label: "UI/UX Designer", icon: Layout, color: "text-indigo-400", bg: "bg-indigo-500/10" },
  { id: "developer", label: "Developer", icon: Code, color: "text-cyan-400", bg: "bg-cyan-500/10" },
  { id: "marketer", label: "Marketer", icon: Megaphone, color: "text-green-400", bg: "bg-green-500/10" },
  { id: "freelancer", label: "Freelancer", icon: Briefcase, color: "text-amber-400", bg: "bg-amber-500/10" },
  { id: "other", label: "Other", icon: PlusCircle, color: "text-slate-400", bg: "bg-slate-500/10" },
];

const CATEGORIES = [
  "Tech & AI", "Finance & Business", "Fashion & Lifestyle", 
  "Education", "Comedy & Entertainment", "Gaming", 
  "Beauty & Skincare", "Health & Fitness", "Travel", "Food & Cooking",
  "Design", "Marketing", "Software Development", "Music & Arts", "Other"
];

export default function JoinAsCreatorPage() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [step, setStep] = useState(1);
  
  const [formData, setFormData] = useState({
    fullName: profile?.fullName || "",
    brandName: "",
    email: profile?.email || "",
    phone: "",
    city: "",
    country: "",
    role: "", // What do you do?
    joinAs: "content_creator",
    mainCategory: CATEGORIES[0],
    subCategory: "",
    skills: [] as string[],
    skillInput: "",
    yearsOfExperience: "",
    availability: "freelance" as any,
    shortBio: "",
    whyJoin: "",
    portfolioLink: "",
    additionalLinks: [] as string[],
    linkInput: "",
    primaryPlatform: "Instagram",
    audienceSize: "",
    niche: "",
    linkedinLink: "",
    instagramLink: "",
    youtubeLink: "",
    githubLink: "",
    adminMessage: ""
  });

  const addSkill = () => {
    if (formData.skillInput.trim() && !formData.skills.includes(formData.skillInput.trim())) {
      setFormData({
        ...formData,
        skills: [...formData.skills, formData.skillInput.trim()],
        skillInput: ""
      });
    }
  };

  const removeSkill = (skill: string) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(s => s !== skill)
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const applicationData = {
        fullName: formData.fullName,
        brandName: formData.brandName,
        email: formData.email,
        phone: formData.phone,
        city: formData.city,
        country: formData.country,
        role: formData.role,
        joinAs: formData.joinAs,
        mainCategory: formData.mainCategory,
        subCategory: formData.subCategory,
        skills: formData.skills,
        yearsOfExperience: formData.yearsOfExperience,
        availability: formData.availability,
        shortBio: formData.shortBio,
        whyJoin: formData.whyJoin,
        portfolioLink: formData.portfolioLink,
        primaryPlatform: formData.primaryPlatform,
        audienceSize: formData.audienceSize,
        niche: formData.niche,
        linkedinLink: formData.linkedinLink,
        instagramLink: formData.instagramLink,
        youtubeLink: formData.youtubeLink,
        githubLink: formData.githubLink,
        adminMessage: formData.adminMessage,
        status: "pending",
        userId: user?.uid || null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await addDoc(collection(db, "creatorApplications"), applicationData);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error("Error submitting application:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen pt-32 pb-12 px-6 bg-[#030303] flex items-center justify-center relative overflow-hidden">
        {/* Success Background Bloom */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/10 blur-[160px] rounded-full pointer-events-none" />
        
        <div className="max-w-xl w-full text-center relative z-10">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-40 h-40 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-12 border border-emerald-500/20 relative rotate-6"
          >
            <CheckCircle2 className="w-20 h-20 text-emerald-500 -rotate-6" />
            <motion.div 
               animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.4, 0.2] }}
               transition={{ repeat: Infinity, duration: 3 }}
               className="absolute inset-0 bg-emerald-500/10 rounded-[2.5rem]"
            />
          </motion.div>
          
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <h1 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tight mb-6 italic leading-none">
              Node <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500">Scheduled.</span>
            </h1>
            <p className="text-slate-400 text-lg md:text-xl mb-12 leading-relaxed">
              Your application has entered our vetting pipeline. An elite curator will review your credentials within 24-48 hours. Keep an eye on your secure comms.
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={() => window.location.href = "/"}
              className="w-full sm:w-auto px-12 py-5 bg-white text-black font-black uppercase tracking-[0.2em] text-xs rounded-2xl hover:bg-emerald-500 hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-2xl"
            >
              Return to Command Center
            </button>
            <button
               onClick={() => window.location.href = "/directory"}
               className="w-full sm:w-auto px-10 py-5 bg-white/5 border border-white/5 text-slate-400 font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-white/10 transition-all"
            >
              Browse Network
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-32 px-4 bg-[#0a0a0a]">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
         <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
         <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />
      </div>

      {/* Hero Section */}
      <div className="max-w-5xl mx-auto mb-20 text-center relative z-10 px-6">
        <motion.div
           initial={{ y: 10, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           className="inline-flex items-center gap-3 px-4 py-2 bg-indigo-500/5 border border-indigo-500/10 rounded-full mb-8"
        >
           <Sparkles className="w-4 h-4 text-indigo-400" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400/80">Talent Onboarding Cycle</span>
        </motion.div>
        
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-9xl font-black text-white uppercase tracking-tighter mb-8 leading-[0.8]"
        >
          Join the <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-white">Global Elite.</span>
        </motion.h1>
        
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="max-w-2xl mx-auto text-slate-400 text-base md:text-xl leading-relaxed"
        >
          Showcase your skills to a network of high-performance brands and enterprises. 
          We manually curate every node to ensure unmatched execution quality.
        </motion.p>
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Progress Stepper */}
        <div className="flex items-center justify-between mb-16 max-w-2xl mx-auto relative">
           <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/5 -translate-y-1/2" />
           <div 
              className="absolute top-1/2 left-0 h-0.5 bg-indigo-500 -translate-y-1/2 transition-all duration-500" 
              style={{ width: `${((step - 1) / 3) * 100}%` }}
           />
           {[
             { step: 1, icon: User, label: "Identity" },
             { step: 2, icon: Award, label: "Skills" },
             { step: 3, icon: Globe, label: "Socials" },
             { step: 4, icon: Send, label: "Review" }
           ].map((s) => (
             <div key={s.step} className="relative z-10 flex flex-col items-center gap-3">
                <div 
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 border-2 ${
                    step >= s.step 
                      ? "bg-indigo-500 border-indigo-500 text-white shadow-[0_0_20px_rgba(79,70,229,0.3)]" 
                      : "bg-slate-900 border-white/10 text-slate-500"
                  }`}
                >
                   <s.icon className="w-5 h-5" />
                </div>
                <span className={`text-[10px] font-black uppercase tracking-widest ${step >= s.step ? "text-white" : "text-slate-600"}`}>
                   {s.label}
                </span>
             </div>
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
                   <div className="bg-slate-900/40 border border-white/5 rounded-[3rem] p-8 md:p-16 backdrop-blur-3xl shadow-2xl">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                        <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter italic flex items-center gap-4">
                           <span className="text-indigo-500 not-italic font-mono text-xl">01</span>
                           Identity
                        </h2>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Basic Credentials Check</p>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                         <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Legal Full Name</label>
                            <input
                               required
                               type="text"
                               placeholder="e.g. Alexander Pierce"
                               className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium text-xl"
                               value={formData.fullName}
                               onChange={e => setFormData({...formData, fullName: e.target.value})}
                            />
                            <p className="text-[9px] text-slate-600 uppercase tracking-widest leading-none">Used for project contracts and verification.</p>
                         </div>
                         <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Brand / Alias (Optional)</label>
                            <input
                               type="text"
                               placeholder="e.g. Pierce Creative"
                               className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium text-xl"
                               value={formData.brandName}
                               onChange={e => setFormData({...formData, brandName: e.target.value})}
                            />
                            <p className="text-[9px] text-slate-600 uppercase tracking-widest leading-none">Your professional trading name or handle.</p>
                         </div>
                         <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Strategic Email</label>
                            <input
                               required
                               type="email"
                               placeholder="ap@enterprise.com"
                               className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium text-xl"
                               value={formData.email}
                               onChange={e => setFormData({...formData, email: e.target.value})}
                            />
                            <p className="text-[9px] text-slate-600 uppercase tracking-widest leading-none">Primary secure communication channel.</p>
                         </div>
                         <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Direct Line (WhatsApp)</label>
                            <input
                               required
                               type="tel"
                               placeholder="+1-000-000-0000"
                               className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium text-xl"
                               value={formData.phone}
                               onChange={e => setFormData({...formData, phone: e.target.value})}
                            />
                            <p className="text-[9px] text-slate-600 uppercase tracking-widest leading-none">Include country code for rapid synchronization.</p>
                         </div>
                         <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Operational City</label>
                            <input
                               required
                               type="text"
                               placeholder="e.g. San Francisco"
                               className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium text-xl"
                               value={formData.city}
                               onChange={e => setFormData({...formData, city: e.target.value})}
                            />
                         </div>
                         <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Operating Country</label>
                            <input
                               required
                               type="text"
                               placeholder="e.g. USA"
                               className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium text-xl"
                               value={formData.country}
                               onChange={e => setFormData({...formData, country: e.target.value})}
                            />
                         </div>
                      </div>

                      <div className="mt-20 flex justify-end">
                         <button
                           type="button"
                           onClick={() => setStep(2)}
                           className="group flex items-center gap-6 px-14 py-6 bg-white text-black font-black uppercase tracking-[0.2em] text-xs rounded-full hover:bg-indigo-500 hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-2xl shadow-white/10"
                         >
                            Professional Specs <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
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
                   <div className="bg-slate-900/40 border border-white/5 rounded-[3.5rem] p-8 md:p-16 backdrop-blur-3xl shadow-2xl">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                        <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter italic flex items-center gap-4">
                           <span className="text-purple-500 not-italic font-mono text-xl">02</span>
                           Professional Persona
                        </h2>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Skillset & Specializations</p>
                      </div>
                      
                      <div className="space-y-16">
                         <div>
                            <div className="flex items-center justify-between mb-8">
                               <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-1">Primary Discipline</label>
                               <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest">Single Entry Required</span>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                               {JOIN_AS_OPTIONS.map((option) => (
                                 <button
                                   key={option.id}
                                   type="button"
                                   onClick={() => setFormData({...formData, joinAs: option.id})}
                                   className={`group relative p-6 rounded-[2.5rem] border transition-all duration-500 text-left overflow-hidden ${
                                     formData.joinAs === option.id 
                                       ? "bg-indigo-600 border-indigo-400 text-white shadow-2xl shadow-indigo-600/30 ring-4 ring-indigo-500/10"
                                       : "bg-white/[0.02] border-white/5 hover:border-white/20 text-slate-500"
                                   }`}
                                 >
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-all duration-500 ${
                                       formData.joinAs === option.id 
                                       ? "bg-white text-indigo-600 rotate-12 scale-110" 
                                       : option.bg + " " + option.color + " group-hover:scale-110"
                                    }`}>
                                       <option.icon className="w-7 h-7" />
                                    </div>
                                    <span className="text-sm font-black uppercase tracking-tight leading-tight block pr-8">{option.label}</span>
                                    
                                    {formData.joinAs === option.id && (
                                       <motion.div layoutId="role-active" className="absolute top-6 right-6">
                                          <div className="w-2 h-2 bg-white rounded-full animate-pulse shadow-[0_0_10px_white]" />
                                       </motion.div>
                                    )}
                                 </button>
                               ))}
                            </div>
                         </div>

                         <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                            <div className="space-y-4">
                               <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Domain Focus</label>
                               <select
                                 className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white focus:outline-none focus:border-indigo-500 font-black uppercase tracking-widest text-xs cursor-pointer appearance-none"
                                 value={formData.mainCategory}
                                 onChange={e => setFormData({...formData, mainCategory: e.target.value})}
                               >
                                  {CATEGORIES.map(c => <option key={c} value={c} className="bg-slate-950 text-white">{c}</option>)}
                               </select>
                               <p className="text-[9px] text-slate-600 uppercase tracking-widest leading-none italic">Your primary market sector.</p>
                            </div>
                            <div className="space-y-4">
                               <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Operational Title</label>
                               <input
                                 required
                                 type="text"
                                 placeholder="e.g. Lead Motion Strategist"
                                 className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium text-xl"
                                 value={formData.role}
                                 onChange={e => setFormData({...formData, role: e.target.value})}
                               />
                               <p className="text-[9px] text-slate-600 uppercase tracking-widest leading-none italic">How should we introduce you to clients?</p>
                            </div>
                         </div>

                         <div className="space-y-6">
                            <div className="flex items-center justify-between">
                               <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Execution Stack (Skills)</label>
                               <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Press Enter to Add</span>
                            </div>
                            <div className="relative group">
                               <input
                                 type="text"
                                 placeholder="e.g. Cinema 4D, After Effects, Brand Strategy"
                                 className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-6 px-10 text-white placeholder:text-slate-700 outline-none transition-all focus:border-indigo-500/50 focus:bg-white/[0.05]"
                                 value={formData.skillInput}
                                 onChange={e => setFormData({...formData, skillInput: e.target.value})}
                                 onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                               />
                               <button 
                                 type="button"
                                 onClick={addSkill}
                                 className="absolute right-6 top-1/2 -translate-y-1/2 w-10 h-10 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-xl flex items-center justify-center transition-all border border-indigo-500/10"
                               >
                                  <PlusCircle className="w-5 h-5" />
                               </button>
                            </div>
                            <div className="flex flex-wrap gap-3">
                               {formData.skills.map(skill => (
                                 <motion.button
                                   key={skill}
                                   initial={{ scale: 0.9, opacity: 0 }}
                                   animate={{ scale: 1, opacity: 1 }}
                                   type="button"
                                   onClick={() => removeSkill(skill)}
                                   className="group px-6 py-2.5 bg-white/5 border border-white/10 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full flex items-center gap-3 hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-400 transition-all italic"
                                 >
                                    {skill} 
                                    <span className="w-4 h-4 rounded-full bg-white/10 group-hover:bg-red-500/20 flex items-center justify-center text-[10px] leading-none transition-all">×</span>
                                 </motion.button>
                               ))}
                            </div>
                         </div>

                         <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                            <div className="space-y-4">
                               <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Market Experience</label>
                               <input
                                 type="text"
                                 placeholder="e.g. 7+ Years Professional"
                                 className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium text-xl"
                                 value={formData.yearsOfExperience}
                                 onChange={e => setFormData({...formData, yearsOfExperience: e.target.value})}
                               />
                            </div>
                            <div className="space-y-4">
                               <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Availability Protocol</label>
                               <select
                                 className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white focus:outline-none focus:border-indigo-500 font-black uppercase tracking-widest text-xs cursor-pointer appearance-none"
                                 value={formData.availability}
                                 onChange={e => setFormData({...formData, availability: e.target.value as any})}
                               >
                                  <option value="freelance" className="bg-slate-950">Active Freelance</option>
                                  <option value="full_time" className="bg-slate-950">Full Node Capacity</option>
                                  <option value="part_time" className="bg-slate-950">Partial Slot</option>
                                  <option value="on_demand" className="bg-slate-950">On Demand Signal</option>
                               </select>
                            </div>
                         </div>

                         <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Professional Manifest (Bio)</label>
                            <textarea
                               required
                               rows={4}
                               placeholder="Synthesize your unique market position and executional strengths..."
                               className="w-full bg-white/[0.03] border border-white/5 rounded-[2.5rem] p-10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium text-xl resize-none italic leading-relaxed"
                               value={formData.shortBio}
                               onChange={e => setFormData({...formData, shortBio: e.target.value})}
                            />
                            <p className="text-[9px] text-slate-600 uppercase tracking-widest leading-none ml-4">Keep it concise, high-impact, and professional.</p>
                         </div>
                      </div>

                      <div className="mt-20 flex justify-between gap-6">
                         <button
                           type="button"
                           onClick={() => setStep(1)}
                           className="flex items-center gap-4 px-10 py-5 text-slate-600 font-black uppercase tracking-widest text-[10px] rounded-2xl hover:text-white hover:bg-white/5 transition-all"
                         >
                            Back To Identity
                         </button>
                         <button
                           type="button"
                           onClick={() => setStep(3)}
                           className="group flex items-center gap-6 px-14 py-6 bg-white text-black font-black uppercase tracking-[0.2em] text-xs rounded-full hover:bg-indigo-500 hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-2xl shadow-white/10"
                         >
                            Digital Presence <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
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
                   <div className="bg-slate-900/40 border border-white/5 rounded-[3.5rem] p-8 md:p-16 backdrop-blur-3xl shadow-2xl">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                        <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter italic flex items-center gap-4">
                           <span className="text-emerald-500 not-italic font-mono text-xl">03</span>
                           Digital Presence
                        </h2>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Portfolio & Social Footprint</p>
                      </div>
                      
                      <div className="space-y-12">
                         <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Master Portfolio / Showcase Link</label>
                            <div className="relative group">
                               <div className="absolute left-0 bottom-4 text-slate-700 transition-colors group-focus-within:text-indigo-500">
                                  <Globe className="w-6 h-6" />
                               </div>
                               <input
                                 required
                                 type="url"
                                 placeholder="https://yourportfolio.com"
                                 className="w-full pl-10 pr-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium text-xl"
                                 value={formData.portfolioLink}
                                 onChange={e => setFormData({...formData, portfolioLink: e.target.value})}
                               />
                            </div>
                            <p className="text-[9px] text-slate-600 uppercase tracking-widest leading-none ml-1">Must be an active link showcasing your best execution samples.</p>
                         </div>

                         <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                            <div className="space-y-4">
                               <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1 inline-flex items-center gap-2">
                                  <Instagram className="w-3 h-3" /> Instagram Handle
                               </label>
                               <input
                                 type="url"
                                 placeholder="https://instagram.com/handle"
                                 className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium"
                                 value={formData.instagramLink}
                                 onChange={e => setFormData({...formData, instagramLink: e.target.value})}
                               />
                            </div>
                            <div className="space-y-4">
                               <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1 inline-flex items-center gap-2">
                                  <Youtube className="w-3 h-3" /> YouTube Channel
                               </label>
                               <input
                                 type="url"
                                 placeholder="https://youtube.com/@channel"
                                 className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium"
                                 value={formData.youtubeLink}
                                 onChange={e => setFormData({...formData, youtubeLink: e.target.value})}
                               />
                            </div>
                            <div className="space-y-4">
                               <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1 inline-flex items-center gap-2">
                                  <Linkedin className="w-3 h-3" /> LinkedIn Profile
                               </label>
                               <input
                                 type="url"
                                 placeholder="https://linkedin.com/in/handle"
                                 className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium"
                                 value={formData.linkedinLink}
                                 onChange={e => setFormData({...formData, linkedinLink: e.target.value})}
                               />
                            </div>
                            <div className="space-y-4">
                               <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1 inline-flex items-center gap-2">
                                  <Github className="w-3 h-3" /> Technical Hub (GitHub/Behance)
                               </label>
                               <input
                                 type="url"
                                 placeholder="https://github.com/handle"
                                 className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium"
                                 value={formData.githubLink}
                                 onChange={e => setFormData({...formData, githubLink: e.target.value})}
                               />
                            </div>
                         </div>

                         {(formData.joinAs.includes('creator') || formData.joinAs.includes('ugc')) && (
                           <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="grid grid-cols-1 md:grid-cols-2 gap-12 p-10 bg-white/[0.01] border border-white/5 rounded-[3rem] shadow-inner"
                           >
                              <div className="space-y-4">
                                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Dominant Platform</label>
                                 <select
                                   className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white focus:outline-none focus:border-indigo-500 font-black uppercase tracking-widest text-xs appearance-none cursor-pointer"
                                   value={formData.primaryPlatform}
                                   onChange={e => setFormData({...formData, primaryPlatform: e.target.value})}
                                 >
                                    <option value="Instagram" className="bg-slate-950">Instagram</option>
                                    <option value="YouTube" className="bg-slate-950">YouTube</option>
                                    <option value="TikTok" className="bg-slate-950">TikTok</option>
                                    <option value="LinkedIn" className="bg-slate-950">LinkedIn</option>
                                    <option value="X" className="bg-slate-950">X / Twitter</option>
                                    <option value="Other" className="bg-slate-950">Other</option>
                                 </select>
                              </div>
                              <div className="space-y-4">
                                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Total Network Reach</label>
                                 <input
                                   type="text"
                                   placeholder="e.g. 100K+ Aggregated"
                                   className="w-full px-0 py-4 bg-transparent border-b border-white/10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium text-xl"
                                   value={formData.audienceSize}
                                   onChange={e => setFormData({...formData, audienceSize: e.target.value})}
                                 />
                                 <p className="text-[9px] text-slate-600 uppercase tracking-widest leading-none">Your total follower count across all sectors.</p>
                              </div>
                           </motion.div>
                         )}
                      </div>

                      <div className="mt-20 flex justify-between gap-6">
                         <button
                           type="button"
                           onClick={() => setStep(2)}
                           className="flex items-center gap-4 px-10 py-5 text-slate-600 font-black uppercase tracking-widest text-[10px] rounded-2xl hover:text-white hover:bg-white/5 transition-all"
                         >
                            Back To Persona
                         </button>
                         <button
                           type="button"
                           onClick={() => setStep(4)}
                           className="group flex items-center gap-6 px-14 py-6 bg-white text-black font-black uppercase tracking-[0.2em] text-xs rounded-full hover:bg-indigo-500 hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-2xl shadow-white/10"
                         >
                            Final Strategy <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                         </button>
                      </div>
                   </div>
                </motion.div>
              )}

               {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -20, opacity: 0 }}
                  className="space-y-8"
                >
                   <div className="bg-slate-900/40 border border-white/5 rounded-[3.5rem] p-8 md:p-16 backdrop-blur-3xl shadow-2xl">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                        <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter italic flex items-center gap-4">
                           <span className="text-pink-500 not-italic font-mono text-xl">04</span>
                           Final Deployment
                        </h2>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">System Manifest & Commitment</p>
                      </div>
                      
                      <div className="space-y-12">
                         <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Personal Strategy & Motivation</label>
                            <textarea
                               required
                               rows={6}
                               placeholder="Synthesize why you are a high-value node for the Shravion network..."
                               className="w-full bg-white/[0.03] border border-white/5 rounded-[2.5rem] p-10 text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-medium text-xl resize-none italic leading-relaxed"
                               value={formData.adminMessage}
                               onChange={e => setFormData({...formData, adminMessage: e.target.value})}
                            />
                            <p className="text-[9px] text-slate-600 uppercase tracking-widest leading-none ml-4">Tell us about your biggest win or unique execution style.</p>
                         </div>

                         <div className="p-10 bg-indigo-500/5 border border-indigo-500/10 rounded-[3rem] relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                            <Rocket className="absolute -right-8 -bottom-8 w-48 h-48 text-indigo-500/5 -rotate-12 transition-transform duration-1000 group-hover:scale-110 group-hover:rotate-0" />
                            <div className="relative z-10">
                               <div className="flex items-center gap-4 mb-6">
                                  <ShieldCheck className="w-8 h-8 text-indigo-400" />
                                  <h3 className="text-xl font-black text-white uppercase tracking-tight italic">Verified Node Commitment</h3>
                               </div>
                               <p className="text-slate-400 text-sm leading-relaxed mb-8 max-w-2xl">
                                  By initializing this sequence, you confirm that all provided credentials, portfolios, and social metrics are authentic representations of your operational capacity. 
                                  Our manual vetting protocol ensures unmatched integrity across the network.
                                </p>
                               <div className="inline-flex items-center gap-3 px-6 py-2 bg-indigo-500/10 rounded-full border border-indigo-500/20 text-indigo-400">
                                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-ping" />
                                  <span className="text-[9px] font-black uppercase tracking-[0.3em]">Secure Verification Active</span>
                               </div>
                            </div>
                         </div>
                      </div>

                      <div className="mt-20 flex flex-col sm:flex-row justify-between items-center gap-8">
                         <button
                           type="button"
                           onClick={() => setStep(3)}
                           className="flex items-center gap-4 px-10 py-5 text-slate-600 font-black uppercase tracking-widest text-[10px] rounded-2xl hover:text-white hover:bg-white/5 transition-all w-full sm:w-auto justify-center"
                         >
                            Back To Presence
                         </button>
                         <button
                           disabled={loading}
                           type="submit"
                           className="group flex items-center justify-center gap-8 px-20 py-8 bg-white text-black font-black uppercase tracking-[0.3em] text-sm rounded-full hover:bg-emerald-500 hover:text-white transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 shadow-[0_20px_80px_rgba(255,255,255,0.1)] w-full sm:w-auto"
                         >
                            {loading ? (
                               <span className="flex items-center gap-4">
                                  <div className="w-5 h-5 border-3 border-black border-t-transparent rounded-full animate-spin" />
                                  Initializing...
                               </span>
                            ) : (
                               <span className="flex items-center gap-4">
                                  Deploy Protocol <Rocket className="w-6 h-6 transition-transform group-hover:-translate-y-2 group-hover:translate-x-2" />
                               </span>
                            )}
                         </button>
                      </div>
                      <p className="mt-12 text-center text-slate-600 text-[10px] font-black uppercase tracking-[0.4em] italic">
                         Strategic Review Cycle: 24-48 Hours Estimate
                      </p>
                   </div>
                </motion.div>
              )}

           </AnimatePresence>
        </form>
      </div>

      {/* Trust Section */}
      <section className="max-w-7xl mx-auto mt-32 px-6">
         <div className="text-center mb-16">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-800 italic">Network Vetting Architecture</h3>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { title: "Manual Review", desc: "Every node is reviewed by our elite curators for quality control.", icon: User },
              { title: "Identity Vault", desc: "Rigorous verification ensures unmatched project security.", icon: ShieldCheck },
              { title: "Performance Badging", desc: "High-value producers receive tier-verified network badges.", icon: Award },
            ].map((feature, i) => (
              <div key={i} className="group p-10 bg-white/[0.01] border border-white/5 rounded-[3rem] hover:bg-indigo-500/5 hover:border-indigo-500/20 transition-all duration-500">
                 <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-500/5 group-hover:bg-indigo-500/10 border border-white/5 group-hover:border-indigo-500/10 flex items-center justify-center mx-auto text-slate-500 group-hover:text-indigo-400 transition-all duration-500 mb-8 group-hover:rotate-6">
                    <feature.icon className="w-8 h-8" />
                 </div>
                 <h4 className="text-sm font-black text-white uppercase tracking-widest italic mb-4">{feature.title}</h4>
                 <p className="text-[11px] text-slate-500 font-medium leading-relaxed max-w-[220px] mx-auto">{feature.desc}</p>
              </div>
            ))}
         </div>
      </section>
    </div>
  );
}
