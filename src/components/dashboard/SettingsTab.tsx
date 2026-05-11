import { motion } from "motion/react";
import { Settings, Upload, Download, RefreshCw, Zap, User, LogOut } from "lucide-react";
import { RefObject } from "react";

interface SettingsTabProps {
  setAthletes: (athletes: any[]) => void;
  fileInputRef: RefObject<HTMLInputElement>;
}

export function SettingsTab({ setAthletes, fileInputRef }: SettingsTabProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center gap-3 border-b border-white/5 pb-6">
            <div className="p-2.5 bg-teal-500/10 rounded-xl border border-teal-500/20 shadow-[inset_0_0_15px_rgba(0,163,165,0.1)] shrink-0">
                <Settings className="w-6 h-6 text-teal-400" />
            </div>
            <h2 className="text-4xl font-display font-bold text-white tracking-tight">Settings</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-32">
            <div className="bg-[#15161A] border border-white/5 rounded-3xl p-6 shadow-[0_0_40px_rgba(0,0,0,0.5)] flex flex-col relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-48 h-48 bg-teal-500/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none transition-all duration-500 group-hover:bg-teal-500/10" />
                <h3 className="text-xl font-display font-bold text-white mb-6 relative z-10">Account</h3>
                <div className="space-y-4 relative z-10">
                    <div className="flex items-center justify-between p-4 bg-[#0D0E12] rounded-2xl border border-white/5 shadow-inner">
                        <div className="flex items-center gap-4 min-w-0">
                            <div className="w-12 h-12 shrink-0 bg-gradient-to-br from-teal-500/20 to-teal-500/5 text-teal-400 border border-teal-500/30 rounded-full flex items-center justify-center font-bold text-lg shadow-[inset_0_0_10px_rgba(0,163,165,0.2)]">CS</div>
                            <div className="min-w-0">
                                <div className="text-white font-bold text-base sm:text-lg truncate">Coach Account</div>
                            </div>
                        </div>
                        <button onClick={() => {
                            import('../../lib/supabase').then(({ supabase }) => {
                                supabase.auth.signOut();
                            });
                        }} className="shrink-0 flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 rounded-xl text-xs font-bold uppercase tracking-widest transition-all">
                            <LogOut className="w-4 h-4" />
                            Log Out
                        </button>
                    </div>
                </div>
            </div>
            
            <div className="bg-[#15161A] border border-white/5 rounded-3xl p-6 shadow-[0_0_40px_rgba(0,0,0,0.5)] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none transition-all duration-500 group-hover:bg-blue-500/10" />
                <h3 className="text-xl font-display font-bold text-white mb-6 relative z-10">App Preferences</h3>
                <div className="space-y-3 relative z-10">
                    <label className="flex items-center justify-between p-4 bg-[#0D0E12] rounded-2xl border border-white/5 cursor-pointer hover:border-white/10 transition-colors shadow-inner">
                        <div>
                            <div className="text-white font-bold text-sm">Haptic Feedback</div>
                            <div className="text-text-muted text-xs mt-0.5">Vibrate on score entry</div>
                        </div>
                        <div className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                        </div>
                    </label>
                    <label className="flex items-center justify-between p-4 bg-[#0D0E12] rounded-2xl border border-white/5 cursor-pointer hover:border-white/10 transition-colors shadow-inner">
                        <div>
                            <div className="text-white font-bold text-sm">Offline Mode</div>
                            <div className="text-text-muted text-xs mt-0.5">Cache data for offline use</div>
                        </div>
                        <div className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                        </div>
                    </label>
                </div>
            </div>

            <div className="bg-[#15161A] border border-white/5 rounded-3xl p-6 shadow-[0_0_40px_rgba(0,0,0,0.5)] md:col-span-2 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none transition-all duration-500 group-hover:bg-purple-500/10" />
                <h3 className="text-xl font-display font-bold text-white mb-6 relative z-10">Data Management</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
                    <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-4 p-5 bg-[#0D0E12] rounded-2xl border border-white/5 hover:border-teal-500/30 hover:bg-teal-500/5 transition-all text-left shadow-inner group/btn">
                        <div className="p-3 bg-white/5 rounded-xl group-hover/btn:bg-white/10 transition-colors group-hover/btn:scale-110 duration-300"><Upload className="w-5 h-5 text-text-muted group-hover/btn:text-teal-400 transition-colors" /></div>
                        <div>
                            <div className="text-white font-bold text-sm group-hover/btn:text-teal-400 transition-colors">Import CSV</div>
                            <div className="text-text-muted text-xs mt-0.5">Upload athlete roster</div>
                        </div>
                    </button>
                    <button className="flex items-center gap-4 p-5 bg-[#0D0E12] rounded-2xl border border-white/5 hover:border-teal-500/30 hover:bg-teal-500/5 transition-all text-left shadow-inner group/btn">
                        <div className="p-3 bg-white/5 rounded-xl group-hover/btn:bg-white/10 transition-colors group-hover/btn:scale-110 duration-300"><Download className="w-5 h-5 text-text-muted group-hover/btn:text-teal-400 transition-colors" /></div>
                        <div>
                            <div className="text-white font-bold text-sm group-hover/btn:text-teal-400 transition-colors">Export Data</div>
                            <div className="text-text-muted text-xs mt-0.5">Download all trials as CSV</div>
                        </div>
                    </button>
                    <button onClick={async () => {
                        try {
                          const offlineData = localStorage.getItem('offline_trials');
                          if (offlineData) {
                              const trials = JSON.parse(offlineData);
                              if (trials && trials.length > 0) {
                                  const { syncTrials } = await import('../../services/db');
                                  await syncTrials(trials);
                                  localStorage.removeItem('offline_trials');
                                  alert(`Successfully synced ${trials.length} offline trial records to the database.`);
                              } else {
                                  alert("No offline data found to sync.");
                              }
                          } else {
                              alert("No offline data found to sync.");
                          }
                        } catch (error: any) {
                           console.error("Sync error:", error);
                           alert("Failed to sync offline data: " + error.message);
                        }
                    }} className="flex items-center gap-4 p-5 bg-[#0D0E12] rounded-2xl border border-white/5 hover:border-blue-500/30 hover:bg-blue-500/5 transition-all text-left shadow-inner group/btn">
                        <div className="p-3 bg-white/5 rounded-xl group-hover/btn:bg-white/10 transition-colors group-hover/btn:scale-110 duration-300"><RefreshCw className="w-5 h-5 text-text-muted group-hover/btn:text-blue-400 transition-colors" /></div>
                        <div>
                            <div className="text-white font-bold text-sm group-hover/btn:text-blue-400 transition-colors">Sync Offline Data</div>
                            <div className="text-text-muted text-xs mt-0.5">Attempt to sync locally cached trial data</div>
                        </div>
                    </button>
                    <button onClick={async () => {
                        try {
                          const { clearDatabase } = await import('../../services/db');
                          await clearDatabase();
                          setAthletes([]);
                          alert('Database cleared successfully.');
                        } catch (error: any) {
                          console.error('Clear database error:', error);
                          alert('Failed to clear database: ' + (error?.message || 'Unknown error'));
                        }
                    }} className="flex items-center gap-4 p-5 bg-[#0D0E12] rounded-2xl border border-red-500/10 hover:border-red-500/40 hover:bg-red-500/10 transition-all text-left shadow-inner group/btn">
                        <div className="p-3 bg-red-500/5 rounded-xl group-hover/btn:bg-red-500/20 transition-colors group-hover/btn:scale-110 duration-300"><Zap className="w-5 h-5 text-red-500" /></div>
                        <div>
                            <div className="text-red-400 font-bold text-sm">Clear Database</div>
                            <div className="text-red-500/70 text-xs mt-0.5">Permanently delete all athletes and trials</div>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    </motion.div>
  );
}
