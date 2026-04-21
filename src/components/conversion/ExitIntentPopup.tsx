import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Sparkles, Send, Zap, Phone } from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function ExitIntentPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const [hasShown, setHasShown] = useState(false);
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    // Check if user has already seen this popup in previous sessions
    const alreadyShown = localStorage.getItem("shravion_exit_popup_seen");
    if (alreadyShown) {
      setHasShown(true);
      return;
    }

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !hasShown) {
        setIsVisible(true);
        setHasShown(true);
        localStorage.setItem("shravion_exit_popup_seen", "true");
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);
    return () => document.removeEventListener("mouseleave", handleMouseLeave);
  }, [hasShown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "leads"), {
        email,
        whatsapp: whatsapp || "not_provided",
        interest: "exit_intent_protocol",
        source: "exit_intent",
        status: "new",
        createdAt: serverTimestamp()
      });
      setIsSuccess(true);
      setTimeout(() => setIsVisible(false), 2000);
    } catch (error) {
      console.error("Lead submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsVisible(false)}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-lg glassmatic rounded-[3rem] p-10 overflow-hidden border border-white/10 shadow-[0_0_100px_rgba(79,70,229,0.2)]"
          >
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
            
            <button 
              onClick={() => setIsVisible(false)}
              className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-indigo-600/20 rounded-3xl flex items-center justify-center mb-6 border border-indigo-500/30">
                <Sparkles className="w-10 h-10 text-indigo-400" />
              </div>

              <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter mb-4 leading-none">
                Exclusive <span className="text-indigo-400">Network Access</span> Awaits.
              </h2>
              
              <p className="text-slate-400 font-medium mb-8 leading-relaxed">
                Shravion is a curated environment for elite partners. 
                Secure your position on the priority waitlist to unlock world-class execution capabilities.
              </p>

              {isSuccess ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center gap-4 py-4"
                >
                  <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center border border-green-500/30 text-green-400">
                    <Zap className="w-6 h-6 fill-green-400" />
                  </div>
                  <p className="text-white font-bold uppercase tracking-widest text-sm">Priority Access Granted</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="w-full space-y-4">
                  <div className="relative group">
                    <input
                      type="email"
                      required
                      placeholder="Enter your professional email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 focus:border-indigo-500/50 rounded-2xl py-4 px-6 text-white outline-none transition-all placeholder:text-slate-600 group-hover:bg-white/10"
                    />
                  </div>
                  <div className="relative group">
                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="tel"
                      placeholder="WhatsApp Number (Optional)"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 focus:border-indigo-500/50 rounded-2xl py-4 pl-14 pr-6 text-white outline-none transition-all placeholder:text-slate-600 group-hover:bg-white/10"
                    />
                  </div>
                  <button
                    disabled={isSubmitting}
                    className="w-full luxury-button !py-4 !rounded-2xl !text-sm group"
                  >
                    <span>{isSubmitting ? "Securing Slot..." : "Request Priority Access"}</span>
                    <Send className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </button>
                  <p className="text-[10px] text-slate-600 uppercase tracking-widest font-black">
                    *Exclusive onboarding protocols apply • High-performance vetting
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
