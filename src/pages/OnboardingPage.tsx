import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { db } from "../lib/firebase";
import { doc, updateDoc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { User, Briefcase, Link as LinkIcon, Instagram, Youtube, Linkedin, Github, CheckCircle, ArrowRight } from "lucide-react";

export default function OnboardingPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<any>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (profile?.onboarded) {
      navigate("/dashboard");
    }
  }, [profile, navigate]);

  if (!profile) return null;

  const handleUpdate = async (finalData: any) => {
    if (!user) return;
    setIsSubmitting(true);
    try {
      await setDoc(doc(db, "users", user.uid), {
        ...finalData,
        onboarded: true,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  const isBrand = profile.role === "brand";

  return (
    <div className="min-h-screen py-20 px-6 flex flex-col items-center">
      <div className="max-w-2xl w-full">
        <div className="mb-12 flex items-center justify-between">
          <div className="flex gap-2">
             {[1, 2, 3].map(s => (
               <div key={s} className={`h-1.5 w-12 rounded-full transition-all ${s <= step ? 'bg-indigo-500' : 'bg-white/10'}`} />
             ))}
          </div>
          <span className="text-xs font-mono text-slate-500">STEP {step} OF 3</span>
        </div>

        <motion.div
           initial={{ opacity: 0, x: 20 }}
           animate={{ opacity: 1, x: 0 }}
           key={step}
           className="glass-morphism rounded-3xl p-8 md:p-12 shadow-2xl"
        >
          {step === 1 && (
            <div>
              <h2 className="text-3xl font-bold mb-2">Basic Info</h2>
              <p className="text-slate-400 mb-8">Let's start with the basics for your {profile.role} profile.</p>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                    <input 
                      type="text" 
                      defaultValue={profile.fullName}
                      onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      className="w-full bg-slate-950/50 border border-white/5 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50" 
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">{isBrand ? 'Company Name' : 'Profile Category'}</label>
                    <input 
                      type="text" 
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="w-full bg-slate-950/50 border border-white/5 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50" 
                      placeholder={isBrand ? "Acme Corp" : "UGC Creator / Fullstack"}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Short Bio</label>
                  <textarea 
                    rows={4}
                    onChange={(e) => setFormData({...formData, bio: e.target.value})}
                    className="w-full bg-slate-950/50 border border-white/5 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50" 
                    placeholder="Tell us about yourself or your brand..."
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-3xl font-bold mb-2">{isBrand ? 'Project Needs' : 'Skills & Links'}</h2>
              <p className="text-slate-400 mb-8">Tell us what you bring to the table or what you're looking for.</p>
              
              <div className="space-y-6">
                {!isBrand && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Skills (comma separated)</label>
                    <input 
                      type="text" 
                      onChange={(e) => setFormData({...formData, skills: e.target.value.split(',').map(s => s.trim())})}
                      className="w-full bg-slate-950/50 border border-white/5 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50" 
                      placeholder="React, TypeScript, Video Editing"
                    />
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">{isBrand ? 'Website' : 'Portfolio Link'}</label>
                    <div className="relative">
                      <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        type="url" 
                        onChange={(e) => setFormData({...formData, website: e.target.value})}
                        className="w-full bg-slate-950/50 border border-white/5 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-indigo-500/50" 
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Price Range / Budget</label>
                    <input 
                      type="text" 
                      onChange={(e) => setFormData({...formData, pricing: e.target.value})}
                      className="w-full bg-slate-950/50 border border-white/5 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50" 
                      placeholder="$500 - $1000"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-3xl font-bold mb-2">Connect Socials</h2>
              <p className="text-slate-400 mb-8">Link your existing presence to increase trust.</p>
              
              <div className="space-y-4">
                <div className="relative">
                  <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type="text" placeholder="Instagram Username" className="w-full bg-slate-950/50 border border-white/5 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-indigo-500/50" />
                </div>
                <div className="relative">
                  <Youtube className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type="text" placeholder="YouTube Channel" className="w-full bg-slate-950/50 border border-white/5 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-indigo-500/50" />
                </div>
                <div className="relative">
                  <Linkedin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type="text" placeholder="LinkedIn Profile" className="w-full bg-slate-950/50 border border-white/5 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-indigo-500/50" />
                </div>
                <div className="relative">
                  <Github className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type="text" placeholder="GitHub Username" className="w-full bg-slate-950/50 border border-white/5 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-indigo-500/50" />
                </div>
              </div>
            </div>
          )}

          <div className="mt-12 flex justify-between items-center">
             {step > 1 ? (
               <button 
                 onClick={() => setStep(step - 1)}
                 className="text-slate-400 font-bold hover:text-white transition-colors"
               >
                 Back
               </button>
             ) : <div />}
             
             <button 
               onClick={() => step < 3 ? setStep(step + 1) : handleUpdate(formData)}
               disabled={isSubmitting}
               className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-xl shadow-indigo-500/20 flex items-center gap-2"
             >
               {step === 3 ? (isSubmitting ? 'Finalizing...' : 'Complete Setup') : 'Continue'}
               {step < 3 && <ArrowRight className="w-5 h-5" />}
             </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
