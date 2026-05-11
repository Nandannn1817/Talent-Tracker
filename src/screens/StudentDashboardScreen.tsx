import { motion, AnimatePresence } from "motion/react";
import { User, LogOut, Medal, Activity, Timer, TrendingUp, Calendar, Edit2, Check, X, Zap, Trophy, Star, Target, Flame } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function StudentDashboardScreen() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [trials, setTrials] = useState<any[]>([]);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  
  const [editedBiography, setEditedBiography] = useState("");
  const [isEditingBiography, setIsEditingBiography] = useState(false);
  const [savingBiography, setSavingBiography] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        setUserEmail(user.email || null);

        const { data: athletes, error } = await supabase
          .from('athletes')
          .select('*')
          .or(`user_id.eq.${user.id}${user.email ? `,student_email.eq.${user.email}` : ''}`)
          .limit(1);

        if (error) console.error("Error fetching athlete:", error);

        if (athletes && athletes.length > 0) {
          setProfile(athletes[0]);
          setEditedBiography(athletes[0].biography || "");
          // Fetch trials
          const { data: trialData } = await supabase
            .from('trials')
            .select('*')
            .eq('athlete_id', athletes[0].id)
            .order('created_at', { ascending: true });
          
          if (trialData) {
            setTrials(trialData);
          }
        } else {
          setProfile(null);
        }
      } catch (err) {
        console.error("Failed to load athlete profile data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveBiography = async () => {
    if (!profile) return;
    setSavingBiography(true);
    try {
      const { updateAthleteBiography } = await import('../services/db');
      await updateAthleteBiography(profile.id, editedBiography);
      setProfile({ ...profile, biography: editedBiography });
      setIsEditingBiography(false);
    } catch (error) {
      console.error("Failed to save biography", error);
    } finally {
      setSavingBiography(false);
    }
  };

  const handleSignOut = () => {
    supabase.auth.signOut();
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 w-full h-full overflow-y-auto bg-[#0A0A0B] flex flex-col font-body selection:bg-primary-container selection:text-black"
    >
      <header className="px-6 lg:px-8 py-5 border-b border-white/5 flex items-center justify-between sticky top-0 bg-[#0A0A0B]/80 backdrop-blur-xl z-20">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-container/10 flex items-center justify-center border border-primary-container/20 shadow-[inset_0_0_10px_rgba(0,229,255,0.1)]">
               <Activity className="w-5 h-5 text-primary-container" />
            </div>
            <h1 className="text-lg sm:text-xl font-bold font-display uppercase tracking-widest text-white drop-shadow-sm">Student Portal</h1>
        </div>
        <button onClick={handleSignOut} className="p-2 sm:px-4 sm:py-2.5 bg-white/5 border border-white/10 rounded-full sm:rounded-xl hover:bg-white/10 transition-all hover:scale-105 active:scale-95 flex items-center gap-2 shadow-sm">
          <span className="hidden sm:inline font-bold text-xs uppercase tracking-widest text-text-muted">Sign Out</span>
          <LogOut className="w-5 h-5 sm:w-4 sm:h-4 text-white/70" />
        </button>
      </header>

      <main className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto w-full space-y-6 pb-20">
        {loading ? (
          <div className="flex justify-center items-center h-[50vh]">
            <Activity className="w-10 h-10 text-primary-container animate-spin" />
          </div>
        ) : profile ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full">
            
            {/* Top Hero: Profile & Overall Status */}
            <div className="md:col-span-12 relative overflow-hidden rounded-[40px] bg-[#111216] border border-white/5 shadow-2xl p-8 lg:p-12 group flex flex-col md:flex-row items-center md:items-start justify-between gap-8 z-10">
              <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary-container/10 rounded-full blur-[120px] -mr-40 -mt-40 pointer-events-none transition-transform duration-1000 group-hover:scale-110 opacity-60" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#00E5FF]/[0.02] to-transparent pointer-events-none" />
              <div className="absolute bottom-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#00E5FF]/20 to-transparent opacity-80" />
              
              {/* Profile Info */}
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10 text-center md:text-left w-full">
                <motion.div 
                   initial={{ scale: 0.8, rotate: -10 }} 
                   animate={{ scale: 1, rotate: 3 }} 
                   whileHover={{ scale: 1.05, rotate: 0 }}
                   transition={{ type: "spring", stiffness: 300, damping: 20 }}
                   className="shrink-0 w-32 h-32 lg:w-44 lg:h-44 bg-gradient-to-br from-primary-container/30 via-white/10 to-transparent rounded-[3rem] lg:rounded-[4rem] flex items-center justify-center border border-primary-container/40 text-6xl lg:text-7xl font-display font-medium text-primary-container shadow-[inset_0_0_60px_rgba(0,229,255,0.1),0_20px_40px_rgba(0,0,0,0.5)] backdrop-blur-3xl relative overflow-hidden group-hover:border-primary-container/60 cursor-pointer"
                >
                  <div className="absolute inset-0 bg-primary-container/20 blur-3xl rounded-full -z-10 group-hover:bg-primary-container/30 transition-colors duration-500" />
                  <span className="drop-shadow-lg relative z-10">{profile.name?.charAt(0) || <User className="w-16 h-16" />}</span>
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.2)_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </motion.div>
                
                <div className="flex-1 mt-2">
                   <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 mb-4 shadow-inner">
                     <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.8)]" />
                     <span className="text-[10px] uppercase tracking-widest font-bold text-white/70">Online & Ready</span>
                   </div>
                  <h2 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-white mb-4 tracking-tight drop-shadow-sm flex items-center justify-center md:justify-start gap-3">
                    {profile.name}
                  </h2>
                  <div className="flex flex-wrap justify-center md:justify-start gap-3 text-[11px] font-bold uppercase tracking-widest">
                    <span className="bg-[#00E5FF]/10 text-[#00E5FF] px-5 py-2.5 rounded-xl border border-[#00E5FF]/20 shadow-sm flex items-center gap-2 transition-colors hover:bg-[#00E5FF]/20"><Target className="w-3.5 h-3.5" /> Grade {profile.grade}</span>
                    <span className="bg-[#00E5FF]/10 text-[#00E5FF] px-5 py-2.5 rounded-xl border border-[#00E5FF]/20 shadow-sm flex items-center gap-2 transition-colors hover:bg-[#00E5FF]/20"><Activity className="w-3.5 h-3.5" /> Age {profile.age}</span>
                    <span className="bg-primary-container/20 text-primary-container px-5 py-2.5 rounded-xl border border-primary-container/30 shadow-sm flex items-center gap-1.5 transition-colors hover:bg-primary-container/30"><Zap className="w-3.5 h-3.5 fill-current opacity-80" /> {profile.sport}</span>
                  </div>
                  <div className="mt-6 flex flex-wrap justify-center md:justify-start items-center gap-2">
                    <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-black/40 rounded-xl border border-white/5 shadow-inner backdrop-blur-md">
                      <span className="text-[10px] text-white/40 font-mono uppercase tracking-widest">ID</span>
                      <span className="text-[13px] text-white/90 font-mono tracking-wider">{profile.id}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Score Section */}
              <div className="relative z-10 flex flex-col items-center md:items-end w-full md:w-auto mt-8 md:mt-0 pt-8 md:pt-0 border-t md:border-t-0 border-white/10 md:border-l pl-0 md:pl-12 shrink-0 justify-center">
                 <p className="text-[12px] font-bold uppercase tracking-widest text-[#00E5FF] mb-2 flex items-center gap-2"><Trophy className="w-4 h-4" /> Global Score</p>
                 <motion.p 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="text-8xl lg:text-[140px] font-display font-bold text-transparent bg-clip-text bg-gradient-to-br from-white via-primary-container to-[#0088FF] tracking-tighter leading-none filter drop-shadow-[0_0_20px_rgba(0,229,255,0.3)]"
                 >
                    {profile.score}
                 </motion.p>
                 <div className="mt-4 flex items-center justify-end gap-3 w-full max-w-[240px]">
                   <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted shrink-0">Top 10%</span>
                   <div className="h-1.5 flex-1 bg-black/40 rounded-full overflow-hidden shadow-inner border border-white/5">
                     <motion.div initial={{ width: 0 }} animate={{ width: "90%" }} transition={{ duration: 1.5, delay: 0.5 }} className="h-full bg-gradient-to-r from-primary-container to-[#00E5FF] rounded-full shadow-[0_0_10px_#00E5FF]" />
                   </div>
                 </div>
              </div>
            </div>

            {/* Stats Metrics row */}
            <div className="md:col-span-12 grid grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-6 mt-2">
                 <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }} className="bg-[#15161A] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 border border-white/5 shadow-lg relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#00E5FF]/10 blur-3xl rounded-full -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-700" />
                    <Activity className="w-6 h-6 text-[#00E5FF] mb-4 opacity-80" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-1 drop-shadow-sm">Total Trials</p>
                    <p className="text-4xl lg:text-5xl font-mono text-white tracking-tighter drop-shadow-md relative z-10">{trials.length}</p>
                 </motion.div>
                 
                 <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }} className="bg-[#15161A] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 border border-white/5 shadow-lg relative overflow-hidden group">
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary-container/10 blur-3xl rounded-full -ml-10 -mb-10 group-hover:scale-150 transition-transform duration-700" />
                    <TrendingUp className="w-6 h-6 text-primary-container mb-4 opacity-80" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-1 drop-shadow-sm">Avg Score</p>
                    <p className="text-4xl lg:text-5xl font-mono text-white tracking-tighter drop-shadow-md relative z-10">
                      {trials.length > 0 ? (trials.reduce((a, b) => a + (b.score_value || 0), 0) / trials.length).toFixed(1) : "0"}
                    </p>
                 </motion.div>

                 <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }} className="bg-[#15161A] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 border border-white/5 shadow-lg relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 blur-3xl rounded-full -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-700" />
                    <Star className="w-6 h-6 text-yellow-500 mb-4 opacity-80" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-1 drop-shadow-sm">Badges</p>
                    <p className="text-4xl lg:text-5xl font-mono text-white tracking-tighter drop-shadow-md relative z-10">{profile.badges?.length || 0}</p>
                 </motion.div>

                 <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }} className="bg-[#15161A] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 border border-white/5 shadow-lg relative overflow-hidden group flex flex-col justify-center">
                    <div className="absolute bottom-0 right-0 w-32 h-32 bg-orange-500/10 blur-3xl rounded-full -mr-10 -mb-10 group-hover:scale-150 transition-transform duration-700" />
                    <Flame className="w-6 h-6 text-orange-500 mb-4 opacity-80" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-1 drop-shadow-sm">Best Score</p>
                    <p className="text-4xl lg:text-5xl font-mono text-white tracking-tighter drop-shadow-md relative z-10">
                      {trials.length > 0 ? Math.max(...trials.map(t => t.score_value || 0)) : "0"}
                    </p>
                 </motion.div>
            </div>

            {/* Middle Section */}
            <div className="md:col-span-5 space-y-6 mt-2">
              {/* Bio Card */}
              <div className="bg-[#15161A] rounded-[32px] p-8 border border-white/5 shadow-lg relative overflow-hidden group flex flex-col min-h-[300px]">
                <div className="absolute top-0 right-0 w-40 h-40 bg-[#00E5FF]/5 rounded-full blur-[50px] -mr-10 -mt-10 transition-transform duration-700 group-hover:scale-110" />
                <div className="flex items-center justify-between mb-6 relative z-10">
                  <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#00E5FF] flex items-center gap-2">
                    <User className="w-4 h-4" /> Biography
                  </h3>
                  {!isEditingBiography ? (
                    <button onClick={() => setIsEditingBiography(true)} className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-all text-text-muted hover:text-white shadow-sm flex items-center justify-center">
                      <Edit2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button onClick={() => setIsEditingBiography(false)} className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-red-500 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                      <button onClick={handleSaveBiography} disabled={savingBiography} className="p-2 bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 border border-[#00E5FF]/20 rounded-xl text-[#00E5FF] transition-colors">
                        {savingBiography ? <Activity className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      </button>
                    </div>
                  )}
                </div>
                <div className="bg-[#0A0A0B] rounded-[24px] p-6 border border-white/5 shadow-[inset_0_2px_10px_rgba(0,0,0,0.4)] flex-1 flex flex-col relative z-10 group-hover:border-white/10 transition-colors">
                  {isEditingBiography ? (
                    <textarea
                      value={editedBiography}
                      onChange={(e) => setEditedBiography(e.target.value)}
                      className="flex-1 w-full min-h-[140px] bg-transparent text-[14px] text-white outline-none resize-none custom-scrollbar"
                      placeholder="Add personal details..."
                    />
                  ) : (
                    <p className="text-[14px] text-white/80 leading-relaxed whitespace-pre-wrap flex-1 overflow-y-auto max-h-[180px] custom-scrollbar">
                      {profile.biography || <span className="text-white/30 italic">No biography added yet.</span>}
                    </p>
                  )}
                </div>
              </div>

              {/* Badges Hub */}
              <div className="bg-[#15161A] rounded-[32px] p-8 border border-white/5 shadow-lg relative overflow-hidden group flex flex-col items-center justify-center min-h-[300px]">
                   <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/5 blur-[60px] rounded-full transition-transform duration-700 group-hover:scale-110 -mt-10 -mr-10" />
                   <div className="text-center mb-8 relative z-10 w-full">
                     <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#00E5FF] flex items-center justify-center gap-2">
                        <Medal className="w-4 h-4" /> Honor Roll
                     </h3>
                   </div>
                   <div className="flex-1 w-full flex flex-wrap content-start justify-center gap-3 relative z-10">
                     {profile.badges?.length > 0 ? profile.badges.map((b: string, i: number) => (
                        <motion.div 
                          key={b} 
                          initial={{ scale: 0 }} 
                          animate={{ scale: 1 }} 
                          transition={{ delay: i * 0.1, type: "spring", bounce: 0.5 }}
                          whileHover={{ scale: 1.05, y: -2 }}
                          className="bg-gradient-to-br from-[#1C1D21] to-[#111216] border border-white/5 hover:border-yellow-500/30 px-5 py-3.5 rounded-2xl flex flex-col items-center gap-2 min-w-[90px] shadow-[0_10px_20px_rgba(0,0,0,0.3)] transition-colors cursor-default"
                        >
                           <Star className="w-6 h-6 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]" fill="currentColor" />
                           <span className="text-[10px] font-bold uppercase tracking-widest text-white/90 text-center mt-1">{b}</span>
                        </motion.div>
                     )) : (
                        <div className="text-white/30 text-[10px] uppercase tracking-widest font-bold flex flex-col items-center gap-3 mt-4">
                          <Trophy className="w-10 h-10 opacity-20" />
                          No badges yet
                        </div>
                     )}
                   </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-6 mt-2">
              {/* Chart Card */}
              <div className="bg-[#15161A] rounded-[32px] p-8 border border-white/5 shadow-lg relative overflow-hidden group h-[340px] flex flex-col">
                <div className="flex items-center justify-between mb-6 relative z-10">
                  <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#00E5FF] flex items-center gap-2">
                     <TrendingUp className="w-4 h-4" /> Performance History
                  </h3>
                </div>
                 {trials.length > 0 ? (
                   <div className="flex-1 w-full relative z-10">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trials} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorScoreV2" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.5}/>
                              <stop offset="95%" stopColor="#00E5FF" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                          <XAxis dataKey="created_at" tickFormatter={(val) => new Date(val).toLocaleDateString([], { month: 'short', day: 'numeric' })} stroke="rgba(255,255,255,0.3)" fontSize={11} tickMargin={12} axisLine={false} tickLine={false} />
                          <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} axisLine={false} tickLine={false} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#111216', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.6)', padding: '16px' }}
                            itemStyle={{ color: '#00E5FF', fontWeight: 'bold' }}
                            labelFormatter={(lbl) => new Date(lbl).toLocaleDateString()}
                          />
                          <Area type="monotone" dataKey="score_value" stroke="#00E5FF" strokeWidth={3} fill="url(#colorScoreV2)" activeDot={{ r: 6, fill: '#00E5FF', stroke: '#111216', strokeWidth: 3 }} />
                        </AreaChart>
                      </ResponsiveContainer>
                   </div>
                 ) : (
                   <div className="flex-1 flex flex-col items-center justify-center text-text-muted">
                      <TrendingUp className="w-12 h-12 opacity-10 mb-4" />
                      <p className="text-[12px] uppercase tracking-widest font-bold">No performance data available</p>
                   </div>
                 )}
              </div>

              {/* Activity Card */}
              <div className="bg-[#15161A] rounded-[32px] p-8 border border-white/5 shadow-lg flex flex-col h-[260px] relative overflow-hidden group">
                 <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/[0.02] rounded-full blur-[80px] -mr-40 -mt-40 pointer-events-none" />
                 <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#00E5FF] flex items-center gap-2 mb-6 relative z-10">
                    <Calendar className="w-4 h-4" /> Recent Activity
                 </h3>
                 <div className="flex-1 overflow-y-auto pr-3 space-y-3 custom-scrollbar relative z-10">
                   {trials.length > 0 ? (
                      <AnimatePresence>
                         {trials.slice(-10).reverse().map((trial, idx) => (
                            <motion.div 
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.05 }}
                              key={trial.id || idx} 
                              className="bg-[#0A0A0B] p-4 rounded-2xl border border-white/5 flex items-center justify-between hover:border-white/20 hover:bg-white/5 transition-all group/item shadow-[inset_0_0_0_1px_rgba(255,255,255,0.02)]"
                            >
                               <div className="flex items-center gap-4">
                                 <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 group-hover/item:text-[#00E5FF] group-hover/item:border-[#00E5FF]/30 transition-colors shadow-inner">
                                    <Activity className="w-5 h-5" />
                                 </div>
                                 <div>
                                    <p className="text-[14px] font-bold text-white mb-0.5 tracking-tight group-hover/item:translate-x-1 transition-transform">{new Date(trial.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                    <p className="text-[9px] uppercase font-bold text-text-muted tracking-widest">Trial Recorded</p>
                                 </div>
                               </div>
                               <div className="bg-gradient-to-br from-white/10 to-transparent px-5 py-2.5 rounded-[14px] border border-white/10 text-right group-hover/item:border-[#00E5FF]/20 group-hover/item:shadow-[0_0_15px_rgba(0,229,255,0.1)] transition-all">
                                  <p className="text-[16px] font-mono font-bold text-white leading-none group-hover/item:text-[#00E5FF] transition-colors">{trial.score_value}</p>
                               </div>
                            </motion.div>
                         ))}
                      </AnimatePresence>
                   ) : (
                     <div className="text-center text-white/30 h-full flex flex-col items-center justify-center">
                        <Timer className="w-8 h-8 opacity-20 mb-3" />
                        <p className="text-[10px] font-bold uppercase tracking-widest">No activity yet</p>
                     </div>
                   )}
                 </div>
              </div>
            </div>

          </motion.div>
        ) : (
          <div className="text-center bg-[#15161A] rounded-[32px] py-24 px-6 md:px-12 border border-white/5 shadow-[0_20px_60px_rgba(0,0,0,0.5)] max-w-2xl mx-auto mt-10 relative overflow-hidden group">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[400px] bg-red-500/10 rounded-full blur-[120px] pointer-events-none transition-transform duration-1000 group-hover:scale-110 opacity-70" />
            <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-red-500/30 to-transparent opacity-80" />
            
            <div className="relative z-10">
              <div className="w-24 h-24 bg-[#0A0A0B] border border-red-500/20 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner relative">
                <div className="absolute inset-0 bg-red-500/5 blur-xl rounded-[2rem]" />
                <User className="w-10 h-10 text-red-400" />
              </div>
              <h2 className="text-3xl font-display font-medium text-white mb-4 tracking-tight drop-shadow-sm">Profile Not Linked</h2>
              <p className="text-text-muted text-lg mx-auto mb-10 leading-relaxed max-w-md">
                Your profile hasn't been linked to your sign-in email yet. Ask your coach to add this email to your profile access:
                <br /><br />
                <span className="text-white bg-[#0A0A0B] border border-white/10 px-5 py-3 rounded-xl font-mono text-sm select-all tracking-wider text-center flex justify-center break-all shadow-inner">{userEmail || 'your-email@example.com'}</span>
              </p>
              <button onClick={handleSignOut} className="px-8 py-4 bg-white/5 border border-white/10 text-white font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-white/10 hover:-translate-y-1 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 mx-auto focus:ring-2 focus:ring-white/20 outline-none">
                <LogOut className="w-4 h-4" /> Sign Out & Back
              </button>
            </div>
          </div>
        )}
      </main>
    </motion.div>
  );
}
