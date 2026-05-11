import { motion } from "motion/react";
import { Users, Search, Upload, Star } from "lucide-react";
import { RefObject } from "react";

interface RosterTabProps {
  athletes: any[];
  rosterSearchQuery: string;
  setRosterSearchQuery: (query: string) => void;
  fileInputRef: RefObject<HTMLInputElement>;
  selectAthlete: (athlete: any) => void;
}

export function RosterTab({
  athletes,
  rosterSearchQuery,
  setRosterSearchQuery,
  fileInputRef,
  selectAthlete
}: RosterTabProps) {
  const filteredAthletes = athletes.filter(a => 
      a.name?.toLowerCase().includes(rosterSearchQuery.toLowerCase()) ||
      a.id?.toLowerCase().includes(rosterSearchQuery.toLowerCase()) ||
      a.grade?.toLowerCase().includes(rosterSearchQuery.toLowerCase()) ||
      a.sport?.toLowerCase().includes(rosterSearchQuery.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 lg:items-end justify-between border-b border-white/5 pb-6 lg:pb-8">
        <div className="space-y-1 lg:space-y-3">
            <div className="hidden lg:flex items-center gap-3">
                <div className="p-2.5 bg-teal-500/10 rounded-xl border border-teal-500/20 shadow-[inset_0_0_15px_rgba(0,163,165,0.1)] shrink-0">
                    <Users className="w-6 h-6 text-teal-400" />
                </div>
                <h2 className="text-4xl font-display font-bold text-white tracking-tight">Athlete Roster</h2>
            </div>
            <p className="text-text-muted text-sm lg:text-base">You are managing <span className="text-white font-mono font-medium">{athletes.length}</span> athletes in your database.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto mt-2 lg:mt-0">
            <div className="relative flex-1 lg:w-64 xl:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input 
                    type="text" 
                    placeholder="Search by name, ID or grade..." 
                    value={rosterSearchQuery}
                    onChange={(e) => setRosterSearchQuery(e.target.value)}
                    className="w-full bg-[#15161A] border border-white/10 rounded-2xl py-3 pl-11 pr-4 text-sm font-mono text-white placeholder-white/30 focus:border-teal-500/50 outline-none transition-colors shadow-inner"
                />
            </div>
            <button onClick={() => fileInputRef.current?.click()} className="px-5 py-3 rounded-2xl bg-[#15161A] border border-white/10 hover:bg-white/10 hover:border-white/20 transition-colors flex items-center justify-center gap-2 whitespace-nowrap shadow-lg">
                <Upload className="w-4 h-4 text-text-muted" />
                <span className="text-xs font-bold uppercase tracking-widest text-text-muted">Import CSV</span>
            </button>
        </div>
        </div>

        {athletes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-[#15161A] border border-white/5 border-dashed rounded-3xl mt-8 text-center shadow-inner">
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                    <Upload className="w-8 h-8 text-text-muted" />
                </div>
                <h3 className="text-2xl font-display font-bold mb-3">No Database Found</h3>
                <p className="text-text-muted mb-8 max-w-md">Import a CSV file containing ID, Name, Grade, and Age, or sync directly from your school's Google Classroom to build your initial roster.</p>
                <button onClick={() => fileInputRef.current?.click()} className="px-8 py-4 rounded-2xl bg-gradient-to-br from-[#051A1D] to-[#082428] border border-teal-500/40 text-teal-400 font-bold uppercase tracking-widest text-sm hover:border-teal-400 transition-colors shadow-lg">
                    Upload Initial CSV
                </button>
            </div>
        ) : (
            <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredAthletes.slice(0, 100).map(athlete => (
                <div key={athlete.id} onClick={() => selectAthlete(athlete)} className="group bg-[#15161A] border border-white/5 rounded-2xl p-4 hover:border-teal-500/30 transition-all duration-300 cursor-pointer overflow-hidden shadow-sm hover:shadow-lg flex flex-col hover:bg-[#18191E]">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 text-white text-lg font-display font-bold flex items-center justify-center shrink-0">
                            {athlete?.name?.charAt(0) || '?'}
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                    <h3 className="text-sm sm:text-base font-bold text-white truncate max-w-[160px] sm:max-w-[200px]">{athlete?.name || 'Unknown'}</h3>
                                    {athlete.badges?.includes('Starred') && (
                                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 shrink-0" />
                                    )}
                                </div>
                                <p className="text-[10px] text-text-muted font-mono mt-0.5">ID: {athlete.id}</p>
                            </div>
                        </div>
                        <div className="text-right shrink-0">
                            <div className="text-xl font-display font-bold text-white">{athlete.score || '--'}</div>
                            <p className="text-[9px] uppercase tracking-widest text-text-muted font-bold leading-none">Score</p>
                        </div>
                    </div>

                    {/* Expandable details */}
                    <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-all duration-300 ease-in-out">
                        <div className="overflow-hidden">
                                <div className="pt-4 mt-4 border-t border-white/5 flex flex-wrap gap-2">
                                    <div className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-md text-[10px] font-bold text-white uppercase tracking-wider">
                                        <span className="text-text-muted mr-1">Grade</span> {athlete.grade}
                                    </div>
                                    <div className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-md text-[10px] font-bold text-white uppercase tracking-wider">
                                        {athlete.age} YRS
                                    </div>
                                    {athlete.sport && (
                                    <div className="bg-teal-500/10 border border-teal-500/20 px-2.5 py-1 rounded-md text-[10px] font-bold text-teal-400 uppercase tracking-wider">
                                        {athlete.sport}
                                    </div>
                                    )}
                                </div>
                                {athlete.badges?.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                    {athlete.badges.map((b: string) => (
                                        <span key={b} className="text-[9px] font-bold bg-primary-container/10 border border-primary-container/20 text-primary-container px-2 py-1 rounded-md uppercase tracking-wider">{b}</span>
                                    ))}
                                    </div>
                                )}
                        </div>
                    </div>
                </div>
            ))}
            
            <div className="bg-[#15161A]/50 p-6 rounded-2xl border border-white/5 border-dashed hover:border-teal-500/30 hover:bg-teal-500/5 transition-all cursor-pointer flex flex-col items-center justify-center text-center h-full min-h-[72px]" onClick={() => fileInputRef.current?.click()}>
                <div className="w-10 h-10 rounded-full bg-white/5 text-text-muted flex items-center justify-center mb-2">
                    <Upload className="w-5 h-5" />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-text-muted">Import More</h3>
            </div>
            </div>
            {filteredAthletes.length > 100 && (
                <div className="mt-10 py-4 bg-teal-500/5 border border-teal-500/10 rounded-2xl text-center text-teal-400 font-mono text-sm shadow-[inset_0_0_20px_rgba(0,163,165,0.05)]">
                    Showing first 100 of {filteredAthletes.length} students. Use the search to find more.
                </div>
            )}
            </>
        )}
    </motion.div>
  );
}
