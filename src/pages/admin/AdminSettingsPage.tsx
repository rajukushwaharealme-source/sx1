import { useState, useEffect } from "react";
import { 
  Settings, Shield, Database, 
  Terminal, Lock, Globe, Bell,
  Save, RefreshCw, AlertCircle, 
  Key, Server, Cpu, Layers, Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState("platform");
  const [curatedLimit, setCuratedLimit] = useState(3);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, "settings", "global");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setCuratedLimit(docSnap.data().curatedTalentLimit || 3);
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      }
    };
    fetchSettings();
  }, []);

  const handleSaveSettings = async () => {
    setIsSaving(true);
    setSaveStatus("idle");
    try {
      await setDoc(doc(db, "settings", "global"), {
        curatedTalentLimit: curatedLimit,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch (error) {
      console.error("Error saving settings:", error);
      setSaveStatus("error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-10 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">System Configuration</h1>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-2">Core Protocol & Governance Settings</p>
        </div>
        <button 
          onClick={handleSaveSettings}
          disabled={isSaving}
          className="px-6 py-3 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-500/20 active:scale-95 transition-all flex items-center gap-3"
        >
           {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
           {saveStatus === 'success' ? 'Synchronized' : 'Commit Global State'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
         {/* Navigation */}
         <div className="lg:col-span-1 space-y-2">
            {[
              { id: "platform", label: "Operations", icon: Terminal },
              { id: "frontend", label: "UI Layer", icon: Globe },
              { id: "financial", label: "Fiscal Rules", icon: Database },
              { id: "security", label: "Security Layer", icon: Lock },
              { id: "notifications", label: "Broadcast", icon: Bell },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                   activeTab === tab.id ? 'bg-white text-black shadow-2xl' : 'text-slate-500 hover:text-white hover:bg-white/5'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
         </div>

         {/* Settings Pane */}
         <div className="lg:col-span-3 space-y-8">
            <AnimatePresence mode="wait">
               {activeTab === 'platform' && (
                 <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="luxury-card space-y-8"
                 >
                    <div>
                       <h3 className="text-lg font-black text-white uppercase tracking-tight mb-8">Base Operational Protocol</h3>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-2">
                             <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">System Designation</label>
                             <input type="text" defaultValue="SHRAVION COMMAND" className="premium-input !py-4" />
                          </div>
                          <div className="space-y-2">
                             <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">Network Environment</label>
                             <select className="premium-input !py-4">
                                <option>Production Alpha</option>
                                <option>Staging Node</option>
                                <option>Dev Matrix</option>
                             </select>
                          </div>
                       </div>
                    </div>

                    <div className="p-6 bg-rose-500/5 border border-rose-500/10 rounded-2xl flex items-center justify-between">
                       <div className="flex items-center gap-4">
                          <div className="p-3 bg-rose-500/10 rounded-xl">
                             <AlertCircle className="w-6 h-6 text-rose-500" />
                          </div>
                          <div>
                             <p className="text-sm font-black text-white uppercase tracking-tight">System Hibernation</p>
                             <p className="text-[10px] font-black text-rose-500/60 uppercase tracking-widest">Restrict all non-admin intelligence access</p>
                          </div>
                       </div>
                       <button className="px-5 py-2.5 bg-rose-500 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg shadow-rose-500/20 active:scale-95 transition-all">
                          Activate
                       </button>
                    </div>
                 </motion.div>
               )}

               {activeTab === 'frontend' && (
                 <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="luxury-card space-y-8"
                 >
                    <h3 className="text-lg font-black text-white uppercase tracking-tight">Interface Configuration</h3>
                    <div className="space-y-8">
                       <div className="flex items-center justify-between">
                          <div className="max-w-md">
                             <div className="flex items-center gap-3 mb-1">
                                <Sparkles className="w-4 h-4 text-indigo-400" />
                                <p className="text-sm font-black text-white uppercase tracking-tight">Curated Talent Visibility</p>
                             </div>
                             <p className="text-[10px] font-medium text-slate-500 uppercase tracking-widest mt-1">Number of featured profiles to display on landing section before locking</p>
                          </div>
                          <div className="flex items-center gap-4">
                             <input 
                               type="number" 
                               value={curatedLimit} 
                               onChange={(e) => setCuratedLimit(Number(e.target.value))}
                               className="w-24 bg-slate-900 border border-white/10 rounded-xl p-3 text-center text-white font-black" 
                             />
                             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Profiles</span>
                          </div>
                       </div>
                    </div>
                 </motion.div>
               )}

               {activeTab === 'financial' && (
                 <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="luxury-card space-y-10"
                 >
                    <h3 className="text-lg font-black text-white uppercase tracking-tight">Fiscal Governance</h3>
                    <div className="space-y-8">
                       <div className="flex items-center justify-between">
                          <div className="max-w-md">
                             <p className="text-sm font-black text-white uppercase tracking-tight">Platform Intake Percentage</p>
                             <p className="text-[10px] font-medium text-slate-500 uppercase tracking-widest mt-1">Default commission deducted from project gross volume</p>
                          </div>
                          <div className="flex items-center gap-4">
                             <input type="number" defaultValue={20} className="w-24 bg-slate-900 border border-white/10 rounded-xl p-3 text-center text-white font-black" />
                             <span className="text-lg font-black text-slate-500">%</span>
                          </div>
                       </div>
                       
                       <div className="flex items-center justify-between">
                          <div>
                             <p className="text-sm font-black text-white uppercase tracking-tight">Minimum Tactical Budget</p>
                             <p className="text-[10px] font-medium text-slate-500 uppercase tracking-widest mt-1">Lowest capital commitment allowed per request</p>
                          </div>
                          <div className="flex items-center gap-4">
                             <span className="text-lg font-black text-slate-500">$</span>
                             <input type="number" defaultValue={500} className="w-24 bg-slate-900 border border-white/10 rounded-xl p-3 text-center text-white font-black" />
                          </div>
                       </div>
                    </div>
                 </motion.div>
               )}
            </AnimatePresence>

            {/* Performance Metrics Widget */}
            <div className="luxury-card border-white/5 bg-slate-950/20">
               <h3 className="text-sm font-black text-white uppercase tracking-[.2em] mb-10">Real-time Node Health</h3>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-4">
                     <div className="flex items-center gap-3">
                        <Cpu className="w-4 h-4 text-indigo-400" />
                        <span className="text-[10px] font-black text-slate-500 uppercase">Process Load</span>
                     </div>
                     <p className="text-xl font-black text-white italic tracking-tighter">14% ACTIVE</p>
                  </div>
                  <div className="space-y-4">
                     <div className="flex items-center gap-3">
                        <Layers className="w-4 h-4 text-emerald-400" />
                        <span className="text-[10px] font-black text-slate-500 uppercase">Memory Density</span>
                     </div>
                     <p className="text-xl font-black text-white italic tracking-tighter">1.2GB ALLOC</p>
                  </div>
                  <div className="space-y-4">
                     <div className="flex items-center gap-3">
                        <Server className="w-4 h-4 text-amber-500" />
                        <span className="text-[10px] font-black text-slate-500 uppercase">Server Latency</span>
                     </div>
                     <p className="text-xl font-black text-white italic tracking-tighter">24ms RESP</p>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
