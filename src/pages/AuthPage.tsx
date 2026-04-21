import React, { useState, FormEvent } from "react";
import { auth, db } from "../lib/firebase";
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword 
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import { Crown, Mail, Lock, User, Briefcase, Camera, Code, Globe, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { UserRole } from "../types";

export default function AuthPage({ isLogin: initialIsLogin = true }: { isLogin?: boolean }) {
  const [isLogin, setIsLogin] = useState(initialIsLogin);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState(isLogin ? 1 : 0); // 0: Role Selection, 1: Form
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);
      const ADMIN_EMAIL = "shravion1@gmail.com";
      
      if (!docSnap.exists()) {
        const isSuperAdmin = user.email === ADMIN_EMAIL;
        const roleToAssign = isSuperAdmin ? "admin" : selectedRole;

        if (roleToAssign) {
          await setDoc(docRef, {
            uid: user.uid,
            fullName: user.displayName || "",
            email: user.email,
            role: roleToAssign,
            onboarded: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            verified: isSuperAdmin, // Auto-verify super admin
            isFeatured: false,
            visible: true
          });
          navigate(isSuperAdmin ? "/admin" : "/onboarding");
        } else {
          // Need to pick role first
          setStep(0);
        }
      } else {
        const profileData = docSnap.data();
        if (user.email === ADMIN_EMAIL || profileData?.role === 'admin') {
          navigate("/admin");
        } else {
          navigate("/dashboard");
        }
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEmailAuth = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        navigate("/dashboard");
      } else {
        if (!selectedRole) return;
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, "users", result.user.uid), {
          uid: result.user.uid,
          fullName: "",
          email: email,
          role: selectedRole,
          onboarded: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          verified: false,
          isFeatured: false,
          visible: true
        });
        navigate("/onboarding");
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const roles: { id: UserRole; title: string; desc: string; icon: any; color: string }[] = [
    { id: "creator", title: "Content Creator", desc: "Influencers, UGC, & Video Creators", icon: Camera, color: "from-pink-500 to-rose-600" },
    { id: "developer", title: "Tech Architect", desc: "Engineers, Fullstack & Mobile Devs", icon: Code, color: "from-indigo-500 to-blue-600" },
    { id: "freelancer", title: "Design Partner", desc: "Brand, UI/UX & Graphic Designers", icon: Briefcase, color: "from-emerald-500 to-teal-600" },
    { id: "brand", title: "Executive Partner", desc: "Brands, Startups & Global Enterprises", icon: Globe, color: "from-amber-500 to-orange-600" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-slate-950">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-500/5 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-4xl">
        <AnimatePresence mode="wait">
          {step === 0 ? (
            <motion.div
              key="roles"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center"
            >
              <div className="flex justify-center mb-10">
                <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-500/20 rotate-3">
                  <Crown className="text-white w-10 h-10" />
                </div>
              </div>
              <h1 className="text-5xl font-black mb-4 gradient-text">Choose Your Path</h1>
              <p className="text-slate-400 mb-16 text-lg">Position yourself within our curated ecosystem.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {roles.map((role) => (
                  <button
                    key={role.id}
                    onClick={() => {
                      setSelectedRole(role.id);
                      setStep(1);
                    }}
                    className="luxury-card !p-6 text-left group flex flex-col items-start hover:scale-105 transition-all h-full"
                  >
                    <div className={`w-12 h-12 bg-gradient-to-br ${role.color} rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-black/20 group-hover:scale-110 transition-transform`}>
                      <role.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-bold text-lg mb-2 text-white leading-tight">{role.title}</h3>
                    <p className="text-[11px] font-medium text-slate-500 leading-relaxed uppercase tracking-wider">{role.desc}</p>
                    <div className="mt-auto pt-6 flex items-center gap-2 text-indigo-400 font-bold text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                      Join as Member <ArrowRight className="w-4 h-4" />
                    </div>
                  </button>
                ))}
              </div>
              <p className="text-sm text-slate-500">
                Already part of the elite? <button onClick={() => { setIsLogin(true); setStep(1); }} className="text-indigo-400 font-bold hover:underline">Login Console</button>
              </p>
            </motion.div>
          ) : (
            <div className="flex justify-center">
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="glassmatic rounded-[2.5rem] p-12 shadow-2xl w-full max-w-lg border border-white/5 relative"
              >
                {step === 1 && !isLogin && (
                  <button onClick={() => setStep(0)} className="absolute top-8 left-8 text-slate-500 hover:text-white transition-colors">
                    ← Change Role
                  </button>
                )}

                <div className="text-center mb-10">
                  <h2 className="text-4xl font-black text-white mb-3 tracking-tight">
                    {isLogin ? 'Console Login' : 'Initialize Profile'}
                  </h2>
                  <p className="text-slate-500 text-sm font-medium">
                    {isLogin ? 'Authenticating your session...' : `Preparing ${selectedRole} onboarding`}
                  </p>
                </div>

                {error && (
                  <div className="mb-8 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-sm font-medium">
                    {error}
                  </div>
                )}

                <form onSubmit={handleEmailAuth} className="space-y-6">
                  <div className="space-y-2">
                    <label className="micro-label px-1">Email Address</label>
                    <div className="relative group">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="executive@brand.com"
                        className="w-full bg-slate-950/40 border border-white/5 rounded-2xl py-4 pl-14 pr-6 text-white focus:outline-none focus:border-indigo-500/50 focus:bg-slate-950 transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="micro-label px-1">Security Key</label>
                    <div className="relative group">
                      <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full bg-slate-950/40 border border-white/5 rounded-2xl py-4 pl-14 pr-6 text-white focus:outline-none focus:border-indigo-500/50 focus:bg-slate-950 transition-all font-medium"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-lg transition-all shadow-xl shadow-indigo-500/20 active:scale-[0.98] mt-4"
                  >
                    {isLogin ? 'Access Console' : 'Establish Profile'}
                  </button>
                </form>

                <div className="my-10 flex items-center gap-6">
                  <div className="flex-1 h-px bg-white/5" />
                  <span className="micro-label">Cloud Sync</span>
                  <div className="flex-1 h-px bg-white/5" />
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <button
                    onClick={handleGoogleSignIn}
                    className="w-full py-4 glassmatic-light hover:bg-white/10 text-white rounded-2xl font-bold flex items-center justify-center gap-3 border border-white/5 transition-all text-sm"
                  >
                    <img 
                      src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" 
                      className="w-5 h-5" 
                      alt="Google" 
                      referrerPolicy="no-referrer"
                    />
                    Continue with Enterprise Google
                  </button>
                </div>

                <p className="mt-10 text-center text-sm text-slate-500 font-medium">
                  {isLogin ? "New to the platform?" : "Already established?"}
                  <button 
                    onClick={() => {
                      if (isLogin) {
                        setIsLogin(false);
                        setStep(0);
                      } else {
                        setIsLogin(true);
                        setStep(1);
                      }
                    }} 
                    className="ml-2 text-indigo-400 font-bold hover:underline"
                  >
                    {isLogin ? 'Join Executive Network' : 'Log In'}
                  </button>
                </p>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
