import { motion } from "motion/react";
import { Search, LogOut, Medal, Activity, Users, Star, Bookmark, Mail, Timer, User, Edit2, Check, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function ScoutDashboardScreen() {
  const [loading, setLoading] = useState(true);
  const [athletes, setAthletes] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sportFilter, setSportFilter] = useState("All");
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  
  const [selectedAthlete, setSelectedAthlete] = useState<any | null>(null);
  const [selectedAthleteTrials, setSelectedAthleteTrials] = useState<any[]>([]);
  const [trialsLoading, setTrialsLoading] = useState(false);
  const [savedAthleteIds, setSavedAthleteIds] = useState<Set<string>>(new Set());
  
  const [isEditingBiography, setIsEditingBiography] = useState(false);
  const [editedBiography, setEditedBiography] = useState("");
  const [savingBiography, setSavingBiography] = useState(false);

  useEffect(() => {
    async function loadAthletes() {
      try {
        // Fetch all athletes (requires RLS policy update to allow authenticated users to SELECT)
        const { data, error } = await supabase
          .from('athletes')
          .select('*')
          .order('score', { ascending: false });

        if (error) {
           console.error("Error fetching generic athletes for scout:", error);
        }
        if (data) {
          setAthletes(data);
        }
      } catch (err) {
        console.error("Failed to load athletes data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAthletes();
    
    // Load saved athletes from local storage
    try {
        const saved = localStorage.getItem('scout_saved_athletes');
        if (saved) {
            setSavedAthleteIds(new Set(JSON.parse(saved)));
        }
    } catch(e) {}
  }, []);

  const handleSignOut = () => {
    supabase.auth.signOut();
  };
  
  const toggleSaveAthlete = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      setSavedAthleteIds(prev => {
          const newSet = new Set(prev);
          if (newSet.has(id)) newSet.delete(id);
          else newSet.add(id);
          
          localStorage.setItem('scout_saved_athletes', JSON.stringify(Array.from(newSet)));
          return newSet;
      });
  };

  const handleToggleStarShortlist = async (e: React.MouseEvent, athlete: any) => {
    e.stopPropagation();
    const isStarred = athlete.badges?.includes('Starred');
    const newBadges = isStarred 
      ? (athlete.badges || []).filter((b: string) => b !== 'Starred')
      : [...(athlete.badges || []), 'Starred'];

    // Optimistic UI update
    setAthletes(athletes.map(a => a.id === athlete.id ? { ...a, badges: newBadges } : a));
    if (selectedAthlete && selectedAthlete.id === athlete.id) {
        setSelectedAthlete({ ...selectedAthlete, badges: newBadges });
    }
    
    try {
        const { error } = await supabase
            .from('athletes')
            .update({ badges: newBadges })
            .eq('id', athlete.id);
        
        if (error) {
           console.error("Error toggling star:", error);
           setAthletes(athletes); // revert
           if (selectedAthlete && selectedAthlete.id === athlete.id) setSelectedAthlete(athlete);
        }
    } catch (err) {
        console.error("Error saving star:", err);
    }
  };

  const handleSelectAthlete = async (athlete: any) => {
      setSelectedAthlete(athlete);
      setSelectedAthleteTrials([]);
      setTrialsLoading(true);
      setIsEditingBiography(false);
      setEditedBiography(athlete.biography || "");
      
      const { data } = await supabase
          .from('trials')
          .select('*')
          .eq('athlete_id', athlete.id)
          .order('created_at', { ascending: true });
          
      if (data) setSelectedAthleteTrials(data);
      setTrialsLoading(false);
  };

  const handleSaveBiography = async () => {
    if (!selectedAthlete) return;
    setSavingBiography(true);
    try {
      const { error } = await supabase
        .from('athletes')
        .update({ biography: editedBiography })
        .eq('id', selectedAthlete.id);
      
      if (error) throw error;
      
      // Update local state
      setSelectedAthlete({ ...selectedAthlete, biography: editedBiography });
      setAthletes(athletes.map(a => a.id === selectedAthlete.id ? { ...a, biography: editedBiography } : a));
      setIsEditingBiography(false);
    } catch (err) {
      console.error("Error saving biography:", err);
    } finally {
      setSavingBiography(false);
    }
  };

  const sports = ["All", ...Array.from(new Set(athletes.map(a => a.sport)))].filter(Boolean);

  const filteredAthletes = athletes.filter(a => {
      const matchesSearch = a.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            a.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSport = sportFilter === "All" || a.sport === sportFilter;
      const matchesSaved = !showSavedOnly || savedAthleteIds.has(a.id);
      return matchesSearch && matchesSport && matchesSaved;
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 w-full h-full overflow-y-auto bg-[#0A0A0B] flex flex-col font-body"
    >
      <header className="px-6 py-5 border-b border-white/5 flex items-center justify-between sticky top-0 bg-[#0A0A0B]/80 backdrop-blur z-20">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-container flex items-center justify-center">
               <Search className="w-5 h-5 text-black font-bold" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold font-display uppercase tracking-widest text-primary-container">Talent Finder</h1>
        </div>
        <button onClick={handleSignOut} className="p-2 sm:px-4 sm:py-2.5 bg-white/5 border border-white/10 rounded-full sm:rounded-xl hover:bg-white/10 transition-colors flex items-center gap-2">
          <span className="hidden sm:inline font-bold text-xs uppercase tracking-widest text-text-muted">Sign Out</span>
          <LogOut className="w-5 h-5 sm:w-4 sm:h-4 text-text-primary" />
        </button>
      </header>

      <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-[1400px] mx-auto w-full flex flex-col gap-8">
        {/* Filters */}
        <div className="flex flex-col gap-6">
            <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="relative w-full">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                    <input 
                        type="text" 
                        placeholder="Search prospects by name or ID..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full bg-[#141518] border border-white/5 rounded-2xl py-4 pl-14 pr-6 text-white focus:outline-none focus:border-primary-container/30 focus:ring-1 focus:ring-primary-container/30 transition-all placeholder:text-text-muted/50 font-medium shadow-inner"
                    />
                </div>
                
                <button
                    onClick={() => setShowSavedOnly(!showSavedOnly)}
                    className={`w-full md:w-auto shrink-0 px-8 py-4 rounded-2xl font-bold text-sm uppercase tracking-widest flex items-center justify-center gap-2.5 transition-all outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0A0A0B] focus:ring-primary-container ${
                        showSavedOnly ? 'bg-primary-container text-black' : 'bg-[#141518] text-white border border-white/10 hover:bg-[#1A1C24]'
                    }`}
                >
                    <Bookmark className={`w-4.5 h-4.5 ${showSavedOnly ? 'fill-current' : ''}`} />
                    Shortlist
                </button>
            </div>
            
            <div className="flex gap-2.5 overflow-x-auto hide-scrollbar pb-2 mask-linear transition-transform">
                {sports.map(sport => (
                    <button
                        key={sport}
                        onClick={() => setSportFilter(sport)}
                        className={`px-5 py-2.5 rounded-full font-bold text-[11px] uppercase tracking-widest whitespace-nowrap transition-colors outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0A0A0B] focus:ring-white/20 ${
                            sportFilter === sport ? 'bg-white text-black' : 'bg-white/5 text-text-muted hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        {sport}
                    </button>
                ))}
            </div>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <Activity className="w-8 h-8 text-primary-container animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredAthletes.map((athlete, idx) => (
               <div key={athlete.id} onClick={() => handleSelectAthlete(athlete)} className="bg-[#141518] rounded-[24px] p-5 border border-white/5 cursor-pointer hover:border-primary-container/40 transition-all hover:-translate-y-1 shadow-lg hover:shadow-primary-container/5 group relative overflow-hidden flex flex-col h-full">
                  <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary-container to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <div className="flex items-start justify-between mb-5">
                     <div className="flex items-center gap-3.5">
                         <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center font-display font-medium text-xl text-primary-container shadow-inner">
                            {athlete.name?.charAt(0) || '?'}
                         </div>
                         <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                               <div className="font-bold text-base sm:text-lg text-white truncate max-w-[120px] tracking-tight">{athlete.name}</div>
                               <button 
                                   onClick={(e) => handleToggleStarShortlist(e, athlete)}
                                   className="p-1 rounded-full hover:bg-white/10 transition-colors z-10 outline-none group/star shrink-0"
                                   title={athlete.badges?.includes('Starred') ? "Remove from shortlist" : "Add to shortlist"}
                               >
                                  <Star 
                                     className={`w-4 h-4 transition-all ${
                                       athlete.badges?.includes('Starred') 
                                         ? 'fill-yellow-400 text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)] scale-110' 
                                         : 'text-text-muted group-hover/star:text-yellow-400/50'
                                     }`} 
                                  />
                               </button>
                            </div>
                            <div className="text-[11px] text-text-muted uppercase tracking-widest font-bold mt-0.5">{athlete.sport} <span className="mx-1">•</span> AGE {athlete.age}</div>
                         </div>
                     </div>
                     <button 
                        onClick={(e) => toggleSaveAthlete(e, athlete.id)}
                        className="p-2 -mr-2 -mt-2 rounded-full hover:bg-white/5 transition-colors z-10 outline-none"
                     >
                         <Bookmark className={`w-5 h-5 ${savedAthleteIds.has(athlete.id) ? 'fill-primary-container text-primary-container' : 'text-text-muted'}`} />
                     </button>
                  </div>
                  
                  <div className="bg-[#0A0A0B] rounded-2xl p-4 flex items-center justify-between mb-5 mt-auto border border-white/5 shadow-inner">
                     <div className="flex flex-col gap-1">
                        <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Score</div>
                        <div className="text-2xl sm:text-3xl font-mono font-medium text-white leading-none tracking-tighter">{athlete.score}</div>
                     </div>
                     <div className="flex flex-col gap-1 text-right">
                        <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Grade</div>
                        <div className="text-sm font-mono font-bold text-white uppercase bg-white/5 px-2.5 py-1 rounded-md">{athlete.grade}</div>
                     </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                     {athlete.badges?.includes('Starred') && (
                        <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 px-2.5 py-1 flex items-center gap-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                           <Star className="w-3.5 h-3.5 fill-current" />
                           Starred
                        </div>
                     )}
                     {athlete.score > 80 && (
                        <div className="bg-primary-container/10 border border-primary-container/20 text-primary-container px-2.5 py-1 flex items-center gap-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                           <Medal className="w-3.5 h-3.5" />
                           Top Prospect
                        </div>
                     )}
                  </div>
               </div>
            ))}

            {filteredAthletes.length === 0 && (
               <div className="col-span-full py-24 flex flex-col items-center justify-center bg-[#141518]/50 rounded-[32px] border border-white/5 border-dashed">
                  <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                     <Search className="w-8 h-8 text-text-muted opacity-50" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">No prospects found</h3>
                  <p className="text-text-muted text-sm">{showSavedOnly ? "You haven't saved any athletes to your shortlist yet." : "Try adjusting your search criteria."}</p>
               </div>
            )}
          </div>
        )}
      </main>

      {/* Detail Modal */}
      {selectedAthlete && (
         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 pb-6 sm:pb-6 font-body">
            <motion.div 
               initial={{ opacity: 0 }} 
               animate={{ opacity: 1 }} 
               exit={{ opacity: 0 }}
               className="absolute inset-0 bg-black/60 backdrop-blur-md" 
               onClick={() => setSelectedAthlete(null)} 
            />
            <motion.div 
               initial={{ opacity: 0, scale: 0.95, y: 20 }} 
               animate={{ opacity: 1, scale: 1, y: 0 }} 
               className="relative w-full max-w-2xl bg-[#0A0A0B] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
               <div className="p-5 sm:p-6 border-b border-white/5 flex items-center justify-between sticky top-0 bg-[#0A0A0B]/90 backdrop-blur z-20">
                 <div className="flex items-center gap-4">
                     <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 text-primary-container font-medium font-display shadow-inner flex items-center justify-center text-2xl shrink-0">
                         {selectedAthlete?.name?.charAt(0) || '?'}
                     </div>
                     <div className="min-w-0">
                         <h2 className="text-xl sm:text-2xl font-bold truncate tracking-tight">{selectedAthlete?.name || 'Unknown'}</h2>
                         <div className="flex items-center gap-2 mt-1">
                             <div className="px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-bold uppercase tracking-widest bg-white/10 text-text-muted">{selectedAthlete?.sport || 'N/A'}</div>
                             <div className="px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-bold uppercase tracking-widest border border-white/10 text-text-muted">Age {selectedAthlete?.age || 'N/A'}</div>
                         </div>
                     </div>
                 </div>
                 <div className="flex items-center gap-2 shrink-0">
                     <button
                        onClick={(e) => toggleSaveAthlete(e, selectedAthlete.id)}
                        className={`w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full transition-all outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0A0A0B] focus:ring-primary-container border ${savedAthleteIds.has(selectedAthlete.id) ? 'bg-primary-container text-black border-primary-container' : 'bg-white/5 text-text-muted border-white/10 hover:text-white hover:bg-white/10'}`}
                     >
                         <Bookmark className={`w-5 h-5 ${savedAthleteIds.has(selectedAthlete.id) ? 'fill-current' : ''}`} />
                     </button>
                     <button 
                        onClick={() => setSelectedAthlete(null)} 
                        className="w-10 h-10 sm:w-12 sm:h-12 bg-white/5 hover:bg-white/10 rounded-full transition-all text-white border border-white/10 flex items-center justify-center outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0A0A0B] focus:ring-white/20"
                     >
                        <span className="text-sm font-bold leading-none">✕</span>
                     </button>
                 </div>
               </div>

               <div className="p-5 sm:p-6 sm:px-8 overflow-y-auto space-y-8 flex-1 bg-[#0A0A0B] hide-scrollbar">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                     <div className="bg-[#141518] border border-white/5 p-5 rounded-[20px] text-center shadow-sm">
                        <p className="text-[11px] text-text-muted font-bold uppercase tracking-wider mb-2">Score</p>
                        <p className="text-3xl font-mono font-medium text-primary-container">{selectedAthlete.score}</p>
                     </div>
                     <div className="bg-[#141518] border border-white/5 p-5 rounded-[20px] text-center shadow-sm">
                        <p className="text-[11px] text-text-muted font-bold uppercase tracking-wider mb-2">Grade</p>
                        <p className="text-3xl font-mono font-medium text-white uppercase">{selectedAthlete.grade}</p>
                     </div>
                     <div className="bg-[#141518] border border-white/5 p-5 rounded-[20px] text-center shadow-sm">
                        <p className="text-[11px] text-text-muted font-bold uppercase tracking-wider mb-2">Trials</p>
                        <p className="text-3xl font-mono font-medium text-white">{selectedAthleteTrials.length}</p>
                     </div>
                     <div className="bg-[#141518] border border-white/5 p-5 rounded-[20px] text-center shadow-sm">
                        <p className="text-[11px] text-text-muted font-bold uppercase tracking-wider mb-2">Badges</p>
                        <p className="text-3xl font-mono font-medium text-white">{selectedAthlete.badges?.length || 0}</p>
                     </div>
                  </div>

                  <div className="bg-gradient-to-b from-[#1A1B20] to-[#141518] border border-white/5 p-6 rounded-[24px] flex flex-col shadow-lg relative overflow-hidden group">
                     <div className="absolute top-0 right-0 w-40 h-40 bg-primary-container/5 rounded-full blur-[50px] transition-transform duration-700 group-hover:scale-110" />
                     <div className="flex items-center justify-between mb-4 relative z-10 w-full border-b border-white/5 pb-4">
                        <h3 className="font-bold text-[11px] uppercase tracking-widest text-[#00E5FF] flex items-center gap-2">
                            <User className="w-4 h-4" /> Personal Details & Biography
                        </h3>
                        {!isEditingBiography ? (
                          <button onClick={() => setIsEditingBiography(true)} className="px-3 py-1.5 sm:px-4 sm:py-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-white border border-white/5 shadow-sm flex items-center gap-2 group/btn">
                            <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-widest opacity-80 group-hover/btn:opacity-100">Edit Notes</span>
                            <Edit2 className="w-3.5 h-3.5 opacity-80 group-hover/btn:opacity-100" />
                          </button>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button onClick={() => { setIsEditingBiography(false); setEditedBiography(selectedAthlete.biography || ""); }} className="px-3 py-1.5 sm:px-4 sm:py-2 bg-red-500/10 hover:bg-red-500/20 rounded-xl text-red-400 transition-colors border border-red-500/20 flex items-center gap-2">
                              <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-widest">Cancel</span>
                              <X className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={handleSaveBiography} disabled={savingBiography} className="px-3 py-1.5 sm:px-4 sm:py-2 bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 rounded-xl text-[#00E5FF] transition-all border border-[#00E5FF]/30 shadow-[0_0_15px_rgba(0,229,255,0.1)] hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] flex items-center gap-2 disabled:opacity-50">
                              <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-widest">Save Notes</span>
                              {savingBiography ? <Activity className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        )}
                     </div>
                     <div className={`bg-[#0A0A0B] rounded-[16px] p-5 w-full relative z-10 min-h-[140px] flex flex-col transition-all duration-300 ${isEditingBiography ? "border border-[#00E5FF]/30 shadow-[0_0_15px_rgba(0,229,255,0.05)_inset]" : "border border-white/5 shadow-inner group-hover:border-white/10"}`}>
                       {isEditingBiography ? (
                          <textarea
                            value={editedBiography}
                            onChange={(e) => setEditedBiography(e.target.value)}
                            className="w-full flex-1 min-h-[100px] bg-transparent text-[14px] leading-relaxed text-white outline-none resize-none custom-scrollbar placeholder:text-white/20"
                            placeholder="Add personal details, background, or notes about this prospect..."
                            autoFocus
                          />
                       ) : (
                          <div className="text-[14px] text-white/80 leading-relaxed whitespace-pre-wrap flex-1 overflow-y-auto max-h-[160px] custom-scrollbar">
                             {selectedAthlete.biography || (
                               <div className="flex flex-col items-center justify-center h-full text-white/20 py-6">
                                 <Edit2 className="w-6 h-6 mb-2 opacity-50" />
                                 <span className="text-[10px] uppercase tracking-widest font-bold">No biography added</span>
                               </div>
                             )}
                          </div>
                       )}
                     </div>
                  </div>

                  <div className="bg-[#141518] border border-white/5 p-6 rounded-[24px] shadow-sm">
                     <h3 className="font-bold text-[11px] mb-6 uppercase tracking-widest text-[#00E5FF] flex items-center gap-2">
                        <Activity className="w-4 h-4" /> Performance Trend
                     </h3>
                     {trialsLoading ? (
                         <div className="flex justify-center p-12"><Activity className="w-8 h-8 text-primary-container animate-spin" /></div>
                     ) : selectedAthleteTrials.length > 0 ? (
                        <div className="h-[220px] w-full mt-2">
                           <ResponsiveContainer width="100%" height="100%">
                             <AreaChart data={selectedAthleteTrials} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                               <defs>
                                 <linearGradient id="colorScore2" x1="0" y1="0" x2="0" y2="1">
                                   <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.4}/>
                                   <stop offset="95%" stopColor="#00E5FF" stopOpacity={0}/>
                                 </linearGradient>
                               </defs>
                               <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                               <XAxis dataKey="created_at" tickFormatter={(val) => new Date(val).toLocaleDateString([], { month: 'short', day: 'numeric' })} stroke="rgba(255,255,255,0.3)" fontSize={11} tickMargin={12} axisLine={false} tickLine={false} />
                               <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} axisLine={false} tickLine={false} />
                               <Tooltip 
                                 contentStyle={{ backgroundColor: '#0A0A0B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', padding: '12px' }}
                                 itemStyle={{ color: '#00E5FF', fontWeight: 'bold' }}
                                 labelFormatter={(lbl) => new Date(lbl).toLocaleDateString()}
                               />
                               <Area type="monotone" dataKey="score_value" stroke="#00E5FF" strokeWidth={3} fillOpacity={1} fill="url(#colorScore2)" />
                             </AreaChart>
                           </ResponsiveContainer>
                        </div>
                     ) : (
                        <div className="bg-[#0A0A0B] rounded-[20px] p-10 text-center text-text-muted border border-white/5">
                            <Timer className="w-8 h-8 opacity-40 mx-auto mb-3" />
                            <p className="text-sm font-medium">No performance data yet.</p>
                        </div>
                     )}
                  </div>
               </div>

               <div className="p-5 sm:p-6 border-t border-white/5 bg-[#0A0A0B] sticky bottom-0 z-20">
                   <button className="w-full py-4 rounded-2xl bg-primary-container text-black font-bold uppercase tracking-widest hover:bg-primary-container/90 active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(212,240,0,0.15)] hover:shadow-[0_0_40px_rgba(212,240,0,0.25)]">
                       <Mail className="w-5 h-5" />
                       Contact Coach
                   </button>
               </div>
            </motion.div>
         </div>
      )}
    </motion.div>
  );
}
