import React, { useState } from "react";
import { motion } from "motion/react";
import { Send, Sparkles, CheckCircle, ShieldCheck, Zap } from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function LeadForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    interest: "hiring" as "hiring" | "joining",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "leads"), {
        ...formData,
        source: "homepage_quick_inquiry",
        status: "new",
        createdAt: serverTimestamp()
      });
      setIsSuccess(true);
      setFormData({ name: "", email: "", phone: "", company: "", interest: "hiring", message: "" });
    } catch (error) {
      console.error("Lead submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glassmatic rounded-[3rem] p-12 text-center border border-emerald-500/20 bg-emerald-500/5 shadow-[0_20px_50px_rgba(16,185,129,0.1)]"
      >
        <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-emerald-500/20 rotate-3">
          <CheckCircle className="w-8 h-8 text-emerald-400 -rotate-3" />
        </div>
        <h3 className="text-4xl font-black text-white italic uppercase tracking-tight mb-4 leading-none">Signal Received.</h3>
        <p className="text-slate-400 text-sm max-w-[280px] mx-auto leading-relaxed">Our team will synchronize with your request within 24 hours.</p>
        <button 
          onClick={() => setIsSuccess(false)}
          className="mt-10 px-8 py-4 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-white transition-all transition-colors"
        >
          New Inquiry
        </button>
      </motion.div>
    );
  }

  return (
    <div className="glassmatic rounded-[3rem] p-8 md:p-12 relative overflow-hidden group border border-white/5 shadow-2xl">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.03] via-transparent to-purple-500/[0.03] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
      
      <div className="relative z-10">
        <div className="flex items-center gap-4 mb-14">
          <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/5 rounded-full border border-indigo-500/10">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400/80">Direct Channel</span>
          </div>
          <div className="h-px flex-1 bg-white/5" />
        </div>

        <div className="text-center md:text-left mb-14">
          <h3 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter mb-6 leading-[0.8] italic">
            Get in <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-200 to-white">Touch.</span>
          </h3>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em]">Tell us about your next project</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</label>
              <input
                required
                type="text"
                placeholder="Strategist Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-transparent border-b border-white/10 focus:border-indigo-500 text-white outline-none transition-all placeholder:text-slate-800 py-3 text-lg font-medium"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</label>
              <input
                required
                type="email"
                placeholder="hq@enterprise.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-transparent border-b border-white/10 focus:border-indigo-500 text-white outline-none transition-all placeholder:text-slate-800 py-3 text-lg font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Phone / WhatsApp</label>
              <input
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-transparent border-b border-white/10 focus:border-indigo-500 text-white outline-none transition-all placeholder:text-slate-800 py-3 text-lg font-medium"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Company / Brand</label>
              <input
                type="text"
                placeholder="Inc. / Vision X"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="w-full bg-transparent border-b border-white/10 focus:border-indigo-500 text-white outline-none transition-all placeholder:text-slate-800 py-3 text-lg font-medium"
              />
            </div>
          </div>

          <div className="space-y-6">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Reason for contact</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, interest: "hiring" })}
                className={`py-5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all border italic ${
                  formData.interest === 'hiring' 
                  ? 'bg-white text-black border-white shadow-2xl shadow-white/5 scale-[1.02]' 
                  : 'bg-white/5 border-white/5 text-slate-500 hover:text-white'
                }`}
              >
                Hire Talent
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, interest: "joining" })}
                className={`py-5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all border italic ${
                  formData.interest === 'joining' 
                  ? 'bg-white text-black border-white shadow-2xl shadow-white/5 scale-[1.02]' 
                  : 'bg-white/5 border-white/5 text-slate-500 hover:text-white'
                }`}
              >
                Join Network
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">How can we help?</label>
            <textarea
              placeholder="Describe your vision, specific bottlenecks, or goals..."
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full bg-white/[0.02] border border-white/5 focus:border-indigo-500/30 rounded-3xl py-6 px-8 text-white outline-none transition-all placeholder:text-slate-800 min-h-[160px] resize-none italic font-medium leading-relaxed"
            />
          </div>

          <button
            disabled={isSubmitting}
            className="w-full py-8 bg-indigo-600 hover:bg-indigo-500 text-white rounded-3xl group mt-6 transition-all transform active:scale-[0.98] shadow-2xl shadow-indigo-600/20 disabled:opacity-50"
          >
            <span className="flex items-center justify-center gap-6 font-black uppercase tracking-[0.4em] text-xs">
              {isSubmitting ? "Sending..." : "Submit Inquiry"}
              <Send className="w-5 h-5 transition-transform group-hover:translate-x-2 group-hover:-translate-y-1" />
            </span>
          </button>
        </form>

        <div className="mt-14 pt-10 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-4 group cursor-help">
             <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center border border-indigo-500/20 group-hover:bg-indigo-500/20 transition-all">
                <ShieldCheck className="w-5 h-5 text-indigo-400" />
             </div>
             <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-white">Secure Pipeline</p>
                <p className="text-[9px] font-bold uppercase tracking-widest text-slate-600">Encrypted Communication</p>
             </div>
          </div>
          <div className="flex items-center gap-6">
             <div className="flex items-center -space-x-3">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-slate-950 overflow-hidden ring-4 ring-white/5">
                    <img 
                      src={`https://picsum.photos/seed/face-${i}/100/100`} 
                      className="w-full h-full object-cover grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all" 
                      alt="Verified Associate"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ))}
             </div>
             <div className="h-8 w-px bg-white/10" />
             <div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 block">Global Nodes</span>
                <span className="text-[11px] font-black uppercase tracking-tighter text-indigo-400">5,000+ Synchronized</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
