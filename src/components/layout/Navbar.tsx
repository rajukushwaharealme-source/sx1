import { Link, useNavigate, useLocation } from "react-router-dom";
import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { auth, db } from "../../lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { LogOut, LayoutDashboard, Crown, Sparkles, MessageSquare, ArrowLeft, Search, Inbox } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import NotificationCenter from "../notifications/NotificationCenter";

export default function Navbar() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) {
        setUnreadCount(0);
        return;
    }

    // Combined unread listener
    const notifyQuery = query(collection(db, "notifications"), where("userId", "==", user.uid), where("read", "==", false));
    const messagesQuery = query(collection(db, "chatThreads"), where("participants", "array-contains", user.uid));
    
    let unsubMessages: (() => void) | null = null;
    
    const unsubNotify = onSnapshot(notifyQuery, (snap) => {
      if (unsubMessages) unsubMessages();
      unsubMessages = onSnapshot(messagesQuery, (mSnap) => {
          let count = snap.size;
          mSnap.docs.forEach(d => {
             const data = d.data();
             if (data.lastMessage && data.lastMessage.senderId !== user.uid && !data.lastMessage.readBy?.includes(user.uid)) {
                count++;
             }
          });
          setUnreadCount(count);
      });
    });

    return () => {
      unsubNotify();
      if (unsubMessages) unsubMessages();
    };
  }, [user]);

  const showBack = location.pathname !== '/';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/directory?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
    }
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-[60] py-2 md:py-4 px-2 md:px-10 transition-all duration-500 ${
        scrolled ? "md:py-4" : "md:py-6"
      }`}
    >
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="max-w-7xl mx-auto flex items-center justify-between glassmatic rounded-[1.2rem] md:rounded-[2rem] px-2 md:px-8 py-1.5 md:py-3.5 border border-white/5 relative overflow-hidden group"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
        
        <div className="flex items-center gap-2 md:gap-4 relative z-10 flex-shrink-0">
          {showBack && (
            <button 
              onClick={() => navigate(-1)}
              className="p-1.5 md:p-2 hover:bg-white/5 rounded-xl text-white/40 hover:text-white transition-all border border-white/0 hover:border-white/5"
              title="Return to Previous Page"
            >
              <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          )}

          <Link to="/" className="flex items-center gap-2 md:gap-4">
            <div className="relative flex-shrink-0">
              <div className="w-7 h-7 md:w-10 md:h-10 bg-white text-black rounded-lg md:rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                <Crown className="w-4 h-4 md:w-6 h-6" />
              </div>
              <div className="absolute -top-1 -right-1">
                <Sparkles className="w-2 md:w-3 h-2 md:h-3 text-white animate-pulse" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] md:text-xl font-black tracking-[-0.05em] text-white leading-none uppercase truncate max-w-[100px] md:max-w-none">
                Shravion<span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent italic">X</span>
              </span>
              <span className="hidden md:block text-[6px] md:text-[9px] font-black text-white/30 tracking-[0.3em] uppercase leading-none mt-1">Premium Solutions</span>
            </div>
          </Link>
        </div>

        <div className="hidden lg:flex items-center gap-12 relative z-10 w-full max-w-xl px-8">
          <form onSubmit={handleSearch} className="relative w-full group/search">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within/search:text-indigo-400 transition-colors" />
            <input 
              type="text"
              placeholder="SEARCH CATEGORIES (DEV, DESIGNER, WRITER...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-2.5 pl-12 pr-6 text-[10px] font-black uppercase tracking-widest text-white placeholder:text-white/10 focus:outline-none focus:border-indigo-500/30 transition-all focus:bg-white/[0.05]"
            />
          </form>
          
          <div className="flex items-center gap-8 flex-shrink-0">
            {['Talent', 'Services', 'Hire'].map((item) => (
              <Link 
                key={item}
                to={item === 'Hire' ? '/hire' : `/${item.toLowerCase().replace(' ', '-')}`} 
                className="text-[11px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-white transition-all duration-300 relative group/link"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-white group-hover/link:w-full transition-all duration-500" />
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 md:gap-6 relative z-10 flex-shrink-0">
          <AnimatePresence mode="wait">
            {user ? (
              <motion.div 
                key="authed"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 md:gap-6 border-l border-white/10 pl-2 md:pl-6"
              >
                <div className="hidden md:flex items-center gap-3">
                  <NotificationCenter />
                  <Link 
                    to="/inbox" 
                    className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-white/40 hover:text-white transition-all relative"
                    title="Operational Hub"
                  >
                    <Inbox className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center rounded-full border border-slate-950">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </Link>
                  {profile?.role !== 'brand' && profile?.role !== 'admin' && (
                    <Link 
                      to="/marketplace" 
                      className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-white/40 hover:text-white transition-all"
                      title="Live Marketplace"
                    >
                      <Sparkles className="w-5 h-5" />
                    </Link>
                  )}
                </div>

                <div className="flex items-center gap-2 md:gap-4 relative group/panel">
                  <div className="flex items-center bg-white/[0.03] backdrop-blur-md border border-white/10 rounded-lg md:rounded-xl overflow-hidden group-hover:border-cyan-400/40 group-hover:shadow-[0_0_25px_rgba(34,211,238,0.2)] transition-all h-9 md:h-11">
                    <Link 
                      to={(profile?.role === 'admin' || user?.email === 'shravion1@gmail.com') ? '/admin' : '/dashboard'} 
                      className="h-full flex items-center gap-2 px-3 md:px-6 hover:bg-cyan-400/5 transition-all border-r border-white/5"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 md:w-4 h-4 text-white/60 group-hover/panel:text-cyan-400 transition-colors drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
                      <span className="hidden sm:inline text-[9px] md:text-[11px] font-black tracking-widest uppercase text-white group-hover/panel:text-cyan-50 transition-colors">
                        {(profile?.role === 'admin' || user?.email === 'shravion1@gmail.com') ? 'Control' : 'Panel'}
                      </span>
                    </Link>

                    {/* Integrated Hamburger / Menu Trigger */}
                    <button 
                      onClick={() => setIsMobileMenuOpen(true)}
                      className="flex lg:hidden h-full flex-col justify-center items-center gap-1 px-4 hover:bg-cyan-400/10 transition-all"
                    >
                      <div className="w-4 h-0.5 bg-white/60 rounded-full group-hover/panel:bg-cyan-400 transition-colors shadow-[0_0_8px_rgba(34,211,238,0.4)]" />
                      <div className="w-2.5 h-0.5 bg-white/60 rounded-full group-hover/panel:bg-cyan-400 transition-colors shadow-[0_0_8px_rgba(34,211,238,0.4)]" />
                      <div className="w-3.5 h-0.5 bg-white/60 rounded-full group-hover/panel:bg-cyan-400 transition-colors shadow-[0_0_8px_rgba(34,211,238,0.4)]" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="guest"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-6"
              >
                <Link to="/login" className="text-[11px] font-black tracking-[0.2em] uppercase text-white/40 hover:text-white transition-all hidden sm:block">Sign In</Link>
                <div className="flex items-center gap-2 md:gap-3">
                  <Link to="/hire" className="luxury-button-secondary !px-3 md:!px-5 !py-2 !text-[11px] !rounded-xl !uppercase !tracking-widest border border-white/10 hover:border-white/20">
                    <span className="sm:hidden">Hire</span>
                    <span className="hidden sm:inline">Hire Talent</span>
                  </Link>
                  <Link to="/join-as-creator" className="luxury-button !px-3 md:!px-5 !py-2 !text-[11px] !rounded-xl !uppercase !tracking-widest">
                    Join
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setIsMobileMenuOpen(false)}
               className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70]"
            />
            <motion.div 
               initial={{ x: '100%' }}
               animate={{ x: 0 }}
               exit={{ x: '100%' }}
               transition={{ type: 'spring', damping: 25, stiffness: 200 }}
               className="fixed top-0 right-0 bottom-0 w-[80vw] max-w-[320px] bg-slate-950 border-l border-white/10 z-[80] flex flex-col p-8"
            >
               <div className="flex items-center justify-between mb-12">
                  <span className="text-xs font-black uppercase tracking-widest text-white/40">Navigation</span>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:bg-white/5 rounded-xl transition-all">
                    <ArrowLeft className="w-5 h-5 rotate-180" />
                  </button>
               </div>

               <nav className="flex-1 space-y-6">
                 {['Talent', 'Inbox', 'Hire', 'Dashboard'].map((item) => (
                   <Link 
                     key={item}
                     to={item === 'Hire' ? '/hire' : item === 'Talent' ? '/directory' : `/${item.toLowerCase()}`}
                     onClick={() => setIsMobileMenuOpen(false)}
                     className="block text-xl font-black uppercase tracking-tight text-slate-400 hover:text-white transition-colors"
                   >
                     {item}
                   </Link>
                 ))}
               </nav>

               <div className="mt-auto pt-8 border-t border-white/5">
                  <button 
                    onClick={() => {
                        auth.signOut();
                        setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between p-4 bg-rose-500/10 text-rose-500 rounded-2xl group transition-all"
                  >
                    <span className="text-xs font-black uppercase tracking-widest">Logout System</span>
                    <LogOut className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
               </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
}
