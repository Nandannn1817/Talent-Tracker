import { motion } from "motion/react";
import { Trophy, ChevronUp, ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

interface LeaderboardTabProps {
  athletes: any[];
  leaderboardFilter: string;
  setLeaderboardFilter: (filter: string) => void;
  leaderboardSortBy: "score" | "name" | "grade";
  setLeaderboardSortBy: (sortBy: "score" | "name" | "grade") => void;
  leaderboardSortOrder: "desc" | "asc";
  setLeaderboardSortOrder: (order: "desc" | "asc" | ((prev: "desc" | "asc") => "desc" | "asc")) => void;
  selectAthlete: (athlete: any) => void;
}

export function LeaderboardTab({
  athletes,
  leaderboardFilter,
  setLeaderboardFilter,
  leaderboardSortBy,
  setLeaderboardSortBy,
  leaderboardSortOrder,
  setLeaderboardSortOrder,
  selectAthlete
}: LeaderboardTabProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex flex-col xl:flex-row gap-4 xl:gap-6 xl:items-end justify-between border-b border-white/5 pb-6 lg:pb-8">
        <div className="space-y-1 lg:space-y-3">
          <div className="hidden lg:flex items-center gap-3">
              <div className="p-2.5 bg-yellow-500/10 rounded-xl border border-yellow-500/20 shadow-[inset_0_0_15px_rgba(234,179,8,0.1)] shrink-0">
                  <Trophy className="w-6 h-6 text-yellow-500" />
              </div>
              <h2 className="text-4xl font-display font-bold text-white tracking-tight">Leaderboard</h2>
          </div>
          <p className="text-text-muted text-sm lg:text-base">Top performing athletes across your school.</p>
        </div>
        
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 w-full xl:w-auto">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 hide-scrollbar flex-1 lg:flex-none">
              {["All", "Athletics", "Kabaddi", "Boxing"].map(sport => (
                  <button 
                      key={sport}
                      onClick={() => setLeaderboardFilter(sport)}
                      className={cn(
                          "px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all duration-300",
                          leaderboardFilter === sport 
                             ? "bg-yellow-500 text-black shadow-[0_0_20px_rgba(234,179,8,0.3)] shadow-lg" 
                             : "bg-[#15161A] text-text-muted border border-white/5 hover:bg-white/5 hover:border-white/10"
                      )}
                  >
                      {sport}
                  </button>
              ))}
            </div>

            <div className="hidden lg:block w-px h-8 bg-white/10 shrink-0" />

            <div className="flex items-center gap-1 bg-[#15161A] border border-white/5 rounded-xl p-1 overflow-x-auto hide-scrollbar shrink-0">
                {(["score", "name", "grade"] as const).map(sortBy => (
                    <button
                        key={sortBy}
                        onClick={() => {
                           if (leaderboardSortBy === sortBy) {
                               setLeaderboardSortOrder(prev => prev === "desc" ? "asc" : "desc");
                           } else {
                               setLeaderboardSortBy(sortBy);
                               setLeaderboardSortOrder(sortBy === "name" ? "asc" : "desc");
                           }
                        }}
                        className={cn(
                            "flex-1 lg:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap",
                            leaderboardSortBy === sortBy 
                               ? "bg-white/10 text-white" 
                               : "text-text-muted hover:text-white hover:bg-white/5"
                        )}
                    >
                        {sortBy}
                        {leaderboardSortBy === sortBy && (
                            leaderboardSortOrder === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                        )}
                    </button>
                ))}
            </div>
        </div>
      </div>

      <div className="bg-[#15161A] rounded-3xl border border-white/5 overflow-hidden shadow-xl">
         <div className="grid grid-cols-[60px_2fr_1fr_1fr_60px] sm:grid-cols-[80px_2fr_1fr_1fr_80px] p-4 sm:p-6 border-b border-white/5 bg-black/40">
           <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest text-center">Rank</div>
           <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Athlete</div>
           <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest hidden sm:block">Sport</div>
           <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest text-center hidden md:block">Badges</div>
           <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest text-right">Score</div>
         </div>
         
         <div className="divide-y divide-white/5">
           {[...athletes]
               .filter(a => leaderboardFilter === "All" || a.sport === leaderboardFilter)
               .sort((a, b) => {
                   let comparison = 0;
                   if (leaderboardSortBy === "score") {
                       comparison = (a.score || 0) - (b.score || 0);
                   } else if (leaderboardSortBy === "name") {
                       comparison = (a.name || "").localeCompare(b.name || "");
                   } else if (leaderboardSortBy === "grade") {
                       comparison = (a.grade || "").localeCompare(b.grade || "");
                   }
                   return leaderboardSortOrder === "asc" ? comparison : -comparison;
               }).map((athlete, index) => (
             <div key={athlete.id} onClick={() => selectAthlete(athlete)} className="grid grid-cols-[60px_2fr_1fr_1fr_60px] sm:grid-cols-[80px_2fr_1fr_1fr_80px] p-4 sm:p-6 items-center hover:bg-white/5 transition-colors cursor-pointer group">
               <div className="flex justify-center">
                  {index === 0 ? <div className="w-8 h-8 rounded-full bg-yellow-500 text-black flex items-center justify-center font-bold font-display shadow-[0_0_15px_rgba(234,179,8,0.4)]">1</div> : 
                   index === 1 ? <div className="w-8 h-8 rounded-full bg-zinc-300 text-black flex items-center justify-center font-bold font-display shadow-[0_0_15px_rgba(212,212,216,0.3)]">2</div> :
                   index === 2 ? <div className="w-8 h-8 rounded-full bg-[#CD7F32] text-white flex items-center justify-center font-bold font-display shadow-[0_0_15px_rgba(205,127,50,0.3)]">3</div> :
                   <div className="font-display font-bold text-lg text-white/30 group-hover:text-white/50 transition-colors">{index + 1}</div>}
               </div>
               <div className="flex items-center gap-3 pr-2">
                   <div className="hidden sm:flex w-10 h-10 rounded-xl bg-gradient-to-br from-[#111315] to-[#15161A] border border-white/10 text-white font-display font-bold items-center justify-center">
                      {athlete?.name?.charAt(0) || '?'}
                   </div>
                   <div className="min-w-0">
                       <div className="font-bold text-sm sm:text-base text-white truncate">{athlete?.name || 'Unknown'}</div>
                       <div className="text-[10px] text-text-muted font-mono mt-0.5 sm:hidden">{athlete?.sport || 'N/A'}</div>
                   </div>
               </div>
               <div className="text-xs text-text-muted hidden sm:flex items-center">
                   <span className="bg-white/5 px-2 py-1 rounded truncate max-w-[100px]">{athlete.sport}</span>
               </div>
               <div className="hidden md:flex items-center justify-center gap-1.5 flex-wrap">
                 {athlete.badges && athlete.badges.length > 0 ? athlete.badges.slice(0, 2).map((b: string) => (
                   <span key={b} className="text-[9px] font-bold bg-primary-container/10 border border-primary-container/20 text-primary-container px-2 py-1 rounded uppercase tracking-wider">{b}</span>
                 )) : <span className="text-[9px] font-bold uppercase tracking-wider text-text-muted/30">—</span>}
                 {athlete.badges && athlete.badges.length > 2 && (
                   <span className="text-[9px] font-bold bg-white/5 text-text-muted px-1.5 py-1 rounded">+{athlete.badges.length - 2}</span>
                 )}
               </div>
               <div className="text-xl sm:text-2xl font-display font-bold text-white text-right">
                 {athlete.score || '--'}
               </div>
             </div>
           ))}
           {athletes.length === 0 && (
               <div className="p-12 text-center text-text-muted">
                   <Trophy className="w-12 h-12 mx-auto text-white/10 mb-4" />
                   <p>No athletes found.</p>
               </div>
           )}
         </div>
      </div>
    </motion.div>
  );
}
