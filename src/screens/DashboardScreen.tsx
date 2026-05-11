import { motion } from "motion/react";
import React, { useState, useRef, useEffect, useMemo } from "react";
import { 
  Users, Activity, Settings, 
  Bell, Search, Menu, Zap, ChevronRight,
  TrendingUp, Timer, ClipboardList, Trophy,
  Play, Square, PlayCircle, StopCircle, RefreshCw, Home, BarChart2,
  Target, Zap as Lightning, Focus, Mic, Star, CheckCircle2,
  Upload, Download, ChevronUp, ChevronDown, ArrowDownAZ, ArrowUpZA, ArrowDown10, ArrowUp01, LogOut
} from "lucide-react";
import { cn } from "../lib/utils";
import { supabase } from "../lib/supabase";
import { LeaderboardTab } from "../components/dashboard/LeaderboardTab";
import { SettingsTab } from "../components/dashboard/SettingsTab";
import { RosterTab } from "../components/dashboard/RosterTab";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";


const TEST_CATEGORIES = {
  "Athletics": ["100m Sprint", "200m Sprint", "400m Run", "800m Run", "Long Jump", "High Jump", "Shot Put", "Javelin Throw"],
  "Core Fitness": ["Pacer Test", "Push-ups", "Sit-ups", "Sit & Reach", "Plank Duration", "Pull-ups", "BMI"],
  "Soccer": ["50m Dribble", "Penalty Accuracy", "Juggling (Count)", "Pass Accuracy"],
  "Basketball": ["Free Throws (/10)", "Layups (1 min)", "3-Pointers (/10)", "Vertical Jump"],
  "Cricket": ["Bowling Speed", "Catching (/10)", "Batting (Hits)"],
  "Kabaddi/Kho-Kho": ["Agility Test", "Raid Score", "Defensive Holds"],
  "Volleyball": ["Serves (/10)", "Spikes", "Setting Accuracy"],
  "Racket Sports": ["Serve Accuracy", "Volleys (1 min)", "Wall Rally (30s)"],
  "Swimming": ["25m Freestyle", "50m Freestyle", "Breath Holding"],
  "General": ["Participation", "Uniform", "Behavior", "Sportsmanship"]
};

const ALL_CLASSES = Array.from({ length: 12 }, (_, i) => i + 1).flatMap(grade => ["A", "B", "C", "D"].map(section => `${grade}-${section}`));

function LiveClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const dateStr = time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const timeStr = time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

  return (
    <>
      <span className="font-bold">{timeStr}</span>
      <span className="mx-2 opacity-50">&middot;</span>
      <span>{dateStr}</span>
    </>
  );
}

const formatTimeDisplay = (timeInMs: number) => {
  const totalSeconds = Math.floor(timeInMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const centiseconds = Math.floor((timeInMs % 1000) / 10);
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
};

function TimerComponent({
  time,
  setTime,
  isRunning,
  setIsRunning,
  onTimeChange,
}: {
  time: number;
  setTime: React.Dispatch<React.SetStateAction<number>>;
  isRunning: boolean;
  setIsRunning: React.Dispatch<React.SetStateAction<boolean>>;
  onTimeChange?: (time: number) => void;
}) {
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setTime(prev => {
          const next = prev + 10;
          onTimeChange?.(next);
          return next;
        });
      }, 10);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, onTimeChange, setTime]);

  return (
    <div className="bg-[#151619] rounded-2xl p-8 border border-white/10 shadow-2xl flex flex-col items-center justify-center relative overflow-hidden group w-full max-w-md mx-auto">
      <div className={cn(
        "absolute inset-0 bg-red-500/5 transition-opacity duration-500 rounded-2xl pointer-events-none",
        isRunning ? "opacity-100 ring-1 ring-red-500/20 shadow-[inset_0_0_40px_rgba(255,0,0,0.1)]" : "opacity-0"
      )}></div>

      <div className="mb-8 p-6 rounded-full border border-dashed border-text-muted/30 relative">
        <div className={cn("absolute inset-2 rounded-full blur-xl opacity-20 transition-colors", isRunning ? "bg-red-500" : "bg-transparent")}></div>
        <Timer className={cn("w-12 h-12 relative z-10 transition-colors", isRunning ? "text-red-400" : "text-text-muted")} />
      </div>

      <div className="text-center space-y-2 relative z-10">
        <p className="font-mono text-xs text-text-muted tracking-[0.2em] uppercase">Chronometer</p>
        <div className="font-mono text-6xl font-light tracking-wider" style={{ fontVariantNumeric: "tabular-nums" }}>
          {formatTimeDisplay(time)}
        </div>
      </div>

      <div className="flex items-center gap-4 mt-12 relative z-10">
        <button 
          onClick={() => { setTime(0); setIsRunning(false); onTimeChange?.(0); }}
          className="p-4 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
        <button 
          onClick={() => setIsRunning(!isRunning)}
          className={cn(
            "h-16 w-32 rounded-full font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all",
            isRunning 
              ? "bg-red-500 hover:bg-red-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]" 
              : "bg-primary-container hover:bg-primary-container/90 text-on-primary-fixed shadow-[0_0_20px_rgba(212,240,0,0.4)]"
          )}
        >
          {isRunning ? <><Square className="w-4 h-4 fill-current"/> Stop</> : <><Play className="w-4 h-4 fill-current"/> Start</>}
        </button>
      </div>
    </div>
  );
}

export function DashboardScreen() {
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 1024);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedAthlete, setSelectedAthlete] = useState<any | null>(null);
  const [editedBiography, setEditedBiography] = useState("");
  const [savingBiography, setSavingBiography] = useState(false);
  const [editedStudentEmail, setEditedStudentEmail] = useState("");
  const [savingStudentEmail, setSavingStudentEmail] = useState(false);
  const [studentTrials, setStudentTrials] = useState<any[]>([]);
  const [leaderboardFilter, setLeaderboardFilter] = useState<string>("All");
  const [leaderboardSortBy, setLeaderboardSortBy] = useState<"score" | "name" | "grade">("score");
  const [leaderboardSortOrder, setLeaderboardSortOrder] = useState<"desc" | "asc">("desc");
  const [rosterSearchQuery, setRosterSearchQuery] = useState("");

  // Athlete State
  const [athletes, setAthletes] = useState<any[]>([]);
  const [loadingAthletes, setLoadingAthletes] = useState(true);

  useEffect(() => {
     import('../services/db').then(({ fetchAthletes }) => {
         fetchAthletes().then(data => {
             setAthletes(data);
             setLoadingAthletes(false);
         }).catch(err => {
             console.error("Failed to fetch athletes", err);
             setLoadingAthletes(false);
         });
     });
  }, []);

  const selectAthlete = (athlete: any) => {
     setSelectedAthlete(athlete);
     setEditedBiography(athlete.biography || "");
     setEditedStudentEmail(athlete.student_email || "");
     setStudentTrials([]);
     import('../services/db').then(({ fetchTrialsForAthlete }) => {
         fetchTrialsForAthlete(athlete.id).then(data => {
             setStudentTrials(data);
         }).catch(console.error);
     });
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
          const text = event.target?.result as string;
          if (!text) {
              alert("Error reading file or file is empty.");
              return;
          }
          const lines = text.split(/\r?\n/).filter(line => line.trim() !== "");
          const newAthletes: any[] = [];
          
          let startIndex = 0;
          if (lines.length > 0 && lines[0].toLowerCase().includes("name")) {
              startIndex = 1; // Skip header
          }
          
          lines.slice(startIndex).forEach((line, index) => {
              const cols = line.split(',').map(c => c.trim().replace(/^["']|["']$/g, ''));
              let idStr, name, grade, ageStr;
              
              if (cols.length >= 4) {
                  [idStr, name, grade, ageStr] = cols;
              } else if (cols.length === 3) {
                  [name, grade, ageStr] = cols;
              } else if (cols.length === 2) {
                  [name, grade] = cols;
              }

              if (name && grade) {
                  newAthletes.push({
                      id: (parseInt(idStr as string) || (Date.now() + index) % 10000000).toString(),
                      name: name,
                      grade: grade,
                      age: parseInt(ageStr as string) || 12,
                      sport: "General",
                      score: 0,
                      badges: [],
                      last_score: "--"
                  });
              }
          });
          
          if (newAthletes.length > 0) {
              import('../services/db').then(({ upsertAthletes, fetchAthletes }) => {
                  upsertAthletes(newAthletes)
                      .then(() => {
                          alert(`Successfully imported ${newAthletes.length} students.`);
                          return fetchAthletes();
                      })
                      .then(data => {
                          setAthletes(data);
                      })
                      .catch(err => {
                          console.error("Upsert error", err);
                          alert("Failed to upload students to database.");
                      });
              });
          } else {
              alert("Could not parse any valid student rows. Ensure format is: ID, Name, Grade, Age (comma separated).");
          }
      };
      reader.readAsText(file);
      if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const [loggerAthleteId, setLoggerAthleteId] = useState<string>("");
  const [loggerTime, setLoggerTime] = useState<number>(0);
  const [loggerRunning, setLoggerRunning] = useState<boolean>(false);
  const [loggerSaving, setLoggerSaving] = useState<boolean>(false);

  const saveLoggerTrial = async () => {
    if (!loggerAthleteId) {
      alert("Please select an athlete before saving the trial.");
      return;
    }

    if (loggerTime <= 0) {
      alert("Start and stop the timer before saving the trial.");
      return;
    }

    setLoggerSaving(true);
    try {
      const { syncTrials, fetchAthletes } = await import('../services/db');
      const trial = {
        athlete_id: loggerAthleteId,
        category: "General",
        test_name: "Chronometer",
        score_value: parseFloat((loggerTime / 1000).toFixed(2)),
        score_formatted: formatTimeDisplay(loggerTime),
        starred: false,
        absent: false,
      };
      await syncTrials([trial]);
      const data = await fetchAthletes();
      setAthletes(data);
      alert('Trial saved successfully.');
      setLoggerTime(0);
      setLoggerRunning(false);
    } catch (error: any) {
      console.error('Save logger trial error:', error);
      alert('Failed to save the trial: ' + (error?.message || 'Unknown error'));
    } finally {
      setLoggerSaving(false);
    }
  };

  // Batch Entry State
  const [batchSetup, setBatchSetup] = useState<{ classes: string[]; category: string; test: string }>({ 
    classes: [], category: "Athletics", test: ""
  });
  const [batchData, setBatchData] = useState<Record<number, { score: string; absent: boolean; starred: boolean }>>({});
  const [batchStarted, setBatchStarted] = useState(false);
  const [currentBatchAthletes, setCurrentBatchAthletes] = useState<any[]>([]);
  const [classSearch, setClassSearch] = useState("");
  const [isClassDropdownOpen, setIsClassDropdownOpen] = useState(false);

  const inputConfig = useMemo(() => {
    const { category, test } = batchSetup;
    // Default
    if (!test) return { type: "number", placeholder: "0", unit: "pts", feedbackMode: "higher_is_better", max: undefined };

    // General (Pass/Fail)
    if (category === "General" || test === "Participation" || test === "Uniform" || test.includes("Behavior") || test.includes("Sportsmanship")) {
        return { type: "toggle", options: ["Pass", "Fail"], unit: "", feedbackMode: "none", max: undefined }; 
    }

    // Time in seconds with decimals
    if (["100m Sprint", "200m Sprint", "50m Dribble", "Agility Test", "25m Freestyle", "50m Freestyle"].includes(test)) {
        return { type: "time_s", placeholder: "00.00", unit: "s", feedbackMode: "lower_is_better", max: undefined };
    }

    // Time in MM:SS (lower is better)
    if (["400m Run", "800m Run"].includes(test)) {
        return { type: "time_m_s", placeholder: "00:00", unit: "m:s", feedbackMode: "lower_is_better", max: undefined };
    }

    // Time in MM:SS (higher is better)
    if (["Plank Duration", "Breath Holding"].includes(test)) {
        return { type: "time_m_s", placeholder: "00:00", unit: "m:s", feedbackMode: "higher_is_better", max: undefined };
    }

    // Distance in meters
    if (["Long Jump", "High Jump", "Shot Put", "Javelin Throw"].includes(test)) {
        return { type: "distance_m", placeholder: "0.00", unit: "m", feedbackMode: "higher_is_better", max: undefined };
    }

    // Distance in cm or inches
    if (["Vertical Jump", "Sit & Reach"].includes(test)) {
        return { type: "distance_cm", placeholder: "0", unit: "cm", feedbackMode: "higher_is_better", max: undefined };
    }

    // High volume reps
    if (["Pacer Test", "Push-ups", "Sit-ups", "Pull-ups", "Juggling (Count)", "Volleys (1 min)", "Wall Rally (30s)", "Spikes", "Batting (Hits)", "Layups (1 min)"].includes(test)) {
        return { type: "reps", placeholder: "0", unit: "reps", feedbackMode: "higher_is_better", max: undefined };
    }

    // Stepper (out of 10)
    if (["Penalty Accuracy", "Free Throws (/10)", "3-Pointers (/10)", "Catching (/10)", "Serves (/10)", "Setting Accuracy", "Serve Accuracy", "Pass Accuracy"].includes(test)) {
        return { type: "stepper", placeholder: "0", unit: "/10", max: 10, feedbackMode: "higher_is_better" };
    }

    // Stepper (open ended)
    if (["Raid Score", "Defensive Holds"].includes(test)) {
        return { type: "stepper", placeholder: "0", unit: "pts", max: 99, feedbackMode: "higher_is_better" };
    }

    // Specialized: Bowling Speed
    if (test === "Bowling Speed") {
        return { type: "speed_kmh", placeholder: "0", unit: "km/h", feedbackMode: "higher_is_better", max: undefined };
    }

    // Specialized: BMI
    if (test === "BMI") {
        return { type: "bmi", placeholder: "cm/kg", unit: "bmi", feedbackMode: "none", max: undefined }; 
    }

    return { type: "number", placeholder: "0", unit: "pts", feedbackMode: "higher_is_better", max: undefined };
  }, [batchSetup]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleClass = (grade: string) => {
    setBatchSetup(s => ({
      ...s,
      classes: s.classes.includes(grade) ? s.classes.filter(c => c !== grade) : [...s.classes, grade]
    }));
  };

  const markAllPresent = () => {
    setBatchData(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(id => {
        next[parseInt(id)].absent = false;
      });
      return next;
    });
  };

  const markAllDefault = (value: string) => {
    setBatchData(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(id => {
        if (!next[parseInt(id)].absent) {
          next[parseInt(id)].score = value;
        }
      });
      return next;
    });
  };

  const filteredAthletes = useMemo(() => {
    return athletes.filter(a => {
        if (!rosterSearchQuery) return true;
        const query = rosterSearchQuery.toLowerCase();
        return a.name.toLowerCase().includes(query) || 
               a.id.toString().toLowerCase().includes(query) ||
               a.grade.toLowerCase().includes(query);
    });
  }, [athletes, rosterSearchQuery]);

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex h-full w-full bg-background overflow-hidden selection:bg-primary-container selection:text-background"
    >
      <input type="file" accept=".csv" ref={fileInputRef} onChange={handleCsvUpload} className="hidden" />
      {/* Sidebar - Clean Utility Style */}
      <motion.aside
        initial={false}
        animate={{ x: window.innerWidth >= 1024 ? 0 : (sidebarOpen ? 0 : -300) }}
        className={cn(
            "fixed lg:relative z-[60] lg:z-40 w-64 h-full bg-[#111315] border-r border-white/5 flex flex-col transition-transform duration-300",
            window.innerWidth >= 1024 ? "translate-x-0" : (sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0")
        )}
      >
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Zap className="h-8 w-8 text-primary-container fill-primary-container" />
            <h1 className="font-display font-medium text-xl uppercase tracking-widest leading-tight">
              TALENT<br/>TRACKER
            </h1>
          </div>
          {window.innerWidth < 1024 && (
             <button onClick={() => setSidebarOpen(false)} className="p-2 text-text-muted hover:text-white lg:hidden">
                <ChevronRight className="w-5 h-5 rotate-180" />
             </button>
          )}
        </div>

        <div className="px-6 mb-6 mt-2">
            <button 
               onClick={() => fileInputRef.current?.click()} 
               className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 hover:bg-white/10 active:bg-white/20 border border-white/10 transition-colors"
            >
               <Upload className="w-4 h-4 text-primary-container" />
               <span className="text-xs font-bold uppercase tracking-widest text-white">Import CSV Roster</span>
            </button>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {[
            { id: "overview", label: "Home", icon: Home },
            { id: "roster", label: "Athletes", icon: Users },
            { id: "leaderboard", label: "Leaderboard", icon: BarChart2 },
            { id: "settings", label: "Settings", icon: Settings },
          ].map((item) => {
             const isActive = activeTab === item.id || 
                              (item.id === 'overview' && (activeTab === 'batch' || activeTab === 'logger'));
             return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (window.innerWidth < 1024) {
                  setSidebarOpen(false);
                }
              }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all duration-300 relative overflow-hidden group outline-none",
                isActive 
                  ? "text-teal-400 bg-teal-500/10 font-bold"
                  : "text-text-muted hover:text-white hover:bg-white/5"
              )}
            >
              {isActive && (
                 <motion.div layoutId="desktop-nav-indicator" className="absolute left-0 top-0 bottom-0 w-1 bg-teal-400 rounded-r-full" />
              )}
              <item.icon className={cn("w-5 h-5", isActive && "fill-current/20")} />
              <span className="text-sm tracking-wide">{item.label}</span>
            </button>
          )})}
        </nav>

        <div className="p-6 mt-auto">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/10">
              <div className="w-10 h-10 rounded-full bg-[#3A3D42] text-white flex items-center justify-center font-bold font-mono tracking-tighter">
                PT
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">Coach</p>
                <p className="text-xs text-text-muted truncate">School #1024</p>
              </div>
            </div>
            <button 
              onClick={() => supabase.auth.signOut()} 
              className="w-full flex items-center justify-center gap-2 p-3 text-sm font-bold text-red-500 bg-red-500/10 hover:bg-red-500/20 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-[50] lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto bg-[#0B0C10] pb-20 lg:pb-0">
        {/* Header - Hidden on Overview since it has custom header */}
        {activeTab !== "overview" && (
          <header className="sticky top-0 z-30 bg-[#0B0C10]/90 backdrop-blur-md border-b border-white/5 px-6 lg:px-8 py-4 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSidebarOpen(true)}
                className="p-2 -ml-2 text-text-muted hover:text-white rounded-full hover:bg-white/5 transition-colors lg:hidden"
              >
                <Menu className="w-6 h-6" />
              </button>
              <h2 className="font-display font-bold uppercase tracking-widest text-lg">
                {activeTab.replace('-', ' ')}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <button className="relative p-2 text-text-muted hover:text-white rounded-full hover:bg-white/5 transition-colors lg:hidden">
                <Bell className="h-5 w-5" />
              </button>
            </div>
          </header>
        )}

        {/* Dynamic Content view */}
        <div className="flex-1 p-4 sm:p-6 lg:p-10">
          <div className="max-w-2xl lg:max-w-6xl mx-auto space-y-10">
            
            {activeTab === "overview" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                
                {/* Custom Overview Header */}
                <div className="flex items-center justify-between py-4 border-b border-white/5 pb-6">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setSidebarOpen(true)}
                      className="p-2 -ml-2 text-text-muted hover:text-white rounded-full hover:bg-white/5 transition-colors lg:hidden"
                    >
                      <Menu className="w-6 h-6" />
                    </button>
                    <div>
                      <h1 className="text-white font-display font-bold text-2xl tracking-wide">
                        Welcome, Coach
                      </h1>
                      <div className="text-sm text-teal-400 mt-1 font-mono uppercase tracking-widest flex items-center gap-2">
                        <LiveClock />
                      </div>
                    </div>
                  </div>
                  <button className="relative p-3 text-text-muted hover:text-white rounded-full hover:bg-white/5 transition-colors bg-[#15161A] border border-white/5 shadow-lg">
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-2.5 right-3 w-2 h-2 bg-primary-container rounded-full shadow-[0_0_8px_rgba(212,240,0,0.8)]"></span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column (Actions & Alerts) */}
                  <div className="lg:col-span-7 space-y-8">
                    
                    {/* KPI Section / Actions */}
                    <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Primary Action Button */}
                      <button 
                        onClick={() => setActiveTab('batch')}
                        className="w-full bg-gradient-to-br from-[#051A1D] to-[#082428] border border-teal-500/40 p-6 rounded-3xl flex flex-col justify-between group hover:border-teal-400 hover:shadow-[0_0_30px_rgba(0,163,165,0.15)] transition-all h-48"
                      >
                        <div className="flex justify-between items-start w-full">
                          <p className="text-[11px] font-bold uppercase tracking-widest text-teal-500 mb-1">
                            Primary Action
                          </p>
                          <div className="w-12 h-12 rounded-full border border-teal-500/30 flex items-center justify-center text-teal-400 group-hover:scale-110 transition-transform bg-teal-500/10 shadow-[inset_0_0_15px_rgba(0,163,165,0.2)]">
                            <Target className="w-6 h-6" />
                          </div>
                        </div>
                        <div className="text-left w-full mt-4">
                          <p className="font-display text-3xl font-bold text-white tracking-wide">
                            Start Batch<br/>Entry
                          </p>
                        </div>
                      </button>

                      {/* Quick Action Button */}
                      <button 
                        onClick={() => setActiveTab('logger')}
                        className="w-full bg-gradient-to-br from-[#111A0D] to-[#182613] border border-primary-container/40 p-6 rounded-3xl flex flex-col justify-between group hover:border-primary-container hover:shadow-[0_0_30px_rgba(212,240,0,0.15)] transition-all h-48"
                      >
                        <div className="flex justify-between items-start w-full">
                          <p className="text-[11px] font-bold uppercase tracking-widest text-primary-container mb-1">
                            Quick Action
                          </p>
                          <div className="w-12 h-12 rounded-full border border-primary-container/30 flex items-center justify-center text-primary-container group-hover:scale-110 transition-transform bg-primary-container/10 shadow-[inset_0_0_15px_rgba(212,240,0,0.2)]">
                            <Timer className="w-6 h-6" />
                          </div>
                        </div>
                        <div className="text-left w-full mt-4">
                          <p className="font-display text-3xl font-bold text-white tracking-wide">
                            Trial<br/>Logger
                          </p>
                        </div>
                      </button>
                    </section>

                    {/* AI Intel Alerts */}
                    <section className="space-y-5">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-teal-500/10 border border-teal-500/20">
                          <Lightning className="w-5 h-5 text-teal-400 fill-teal-400/20" />
                        </div>
                        <h2 className="font-display font-bold text-xl">AI Intel Alerts</h2>
                      </div>

                      <div className="space-y-4">
                        <div className="bg-[#15161A] border-l-4 border-l-primary-container border-y border-r border-white/5 shadow-lg rounded-r-2xl p-5 flex gap-5 hover:bg-[#18191E] transition-colors relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                            <Activity className="w-24 h-24" />
                          </div>
                          <div className="mt-1 w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center shrink-0 border border-primary-container/20">
                             <TrendingUp className="w-5 h-5 text-primary-container" />
                          </div>
                          <div className="relative z-10">
                            {athletes.length > 0 ? (
                               <>
                                 <h4 className="font-display font-bold text-base text-white mb-1.5">Active Roster Highlights</h4>
                                 <p className="text-sm text-text-muted leading-relaxed mb-4">
                                   You are currently tracking {athletes.length} athletes. Highest recorded talent score is <span className="text-white font-mono">{Math.max(...athletes.map(a => a.score), 0)}</span>.
                                 </p>
                                 <div className="flex gap-2">
                                   <span className="text-[11px] font-bold bg-teal-500/20 text-teal-400 px-2.5 py-1 rounded border border-teal-500/20 uppercase tracking-widest">DATA</span>
                                   <span className="text-[11px] font-bold bg-white/10 text-white/70 px-2.5 py-1 rounded border border-white/10 uppercase tracking-widest">T-1D</span>
                                 </div>
                               </>
                            ) : (
                               <>
                                 <h4 className="font-display font-bold text-base text-white mb-1.5">No Data Available</h4>
                                 <p className="text-sm text-text-muted leading-relaxed mb-4">
                                   Sync trials and update the roster to generate performance intel.
                                 </p>
                               </>
                            )}
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>

                  {/* Right Column (Prospects) */}
                  <div className="lg:col-span-5">
                    {/* Top Prospects */}
                    <section className="bg-[#15161A] border border-white/5 rounded-3xl p-6 shadow-xl h-full flex flex-col">
                      <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-primary-container/10 border border-primary-container/20">
                            <Trophy className="w-5 h-5 text-primary-container" />
                          </div>
                          <h2 className="font-display font-bold text-xl">Top Prospects</h2>
                        </div>
                        <button onClick={() => setActiveTab('leaderboard')} className="text-[11px] font-bold text-teal-400 uppercase tracking-wider hover:text-teal-300">
                          View All
                        </button>
                      </div>

                      <div className="space-y-4 flex-1">
                        {[...athletes].sort((a,b) => b.score - a.score).slice(0, 5).map((prospect, idx) => (
                        <div key={prospect.id} className="group flex items-center gap-4 p-4 bg-black/40 rounded-2xl border border-white/5 cursor-pointer hover:border-white/20 transition-all hover:-translate-y-0.5 shadow-sm hover:shadow-md" onClick={() => selectAthlete(prospect)}>
                          <div className="font-display text-2xl font-bold text-primary-container/60 w-6 text-center group-hover:text-primary-container transition-colors">{idx + 1}</div>
                          <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden text-2xl font-display font-bold text-white group-hover:bg-primary-container/10 group-hover:border-primary-container/30 transition-all">
                             {prospect?.name?.charAt(0) || '?'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-sm text-white truncate">{prospect?.name || 'Unknown'}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] font-bold text-teal-400 bg-teal-400/10 px-1.5 py-0.5 rounded uppercase tracking-wider">{prospect?.sport || 'N/A'}</span>
                              <span className="text-[10px] text-text-muted font-mono truncate">ID: {prospect.id}</span>
                            </div>
                          </div>
                          <div className="text-right pl-2 shrink-0">
                            <div className="font-display font-bold text-xl text-white">{prospect.score}</div>
                            <div className="text-[10px] uppercase tracking-widest text-text-muted font-bold">OVR</div>
                          </div>
                        </div>
                        ))}
                        {athletes.length === 0 && (
                            <div className="text-center py-10 text-text-muted">
                                <Users className="w-10 h-10 mx-auto text-white/10 mb-3" />
                                <p className="text-sm">No athletes available yet.</p>
                            </div>
                        )}
                      </div>
                    </section>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "logger" && (
               <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center min-h-[60vh]">
                 <div className="w-full max-w-sm mb-12">
                   <p className="text-sm text-text-muted uppercase tracking-widest font-bold mb-2 text-center">Select Athlete to Record</p>
                   <select 
                     value={loggerAthleteId}
                     onChange={(e) => setLoggerAthleteId(e.target.value)}
                     className="w-full bg-[#151619] border border-white/10 p-4 rounded-xl text-white outline-none focus:border-primary-container appearance-none text-center font-medium placeholder-text-muted"
                   >
                     <option value="">-- Choose Athlete --</option>
                     {athletes.map(a => <option key={a.id} value={a.id}>{a.name} ({a.sport})</option>)}
                   </select>
                 </div>
                 
                 <TimerComponent 
                   time={loggerTime}
                   setTime={setLoggerTime}
                   isRunning={loggerRunning}
                   setIsRunning={setLoggerRunning}
                   onTimeChange={setLoggerTime}
                 />
                 
                 <div className="mt-12 flex gap-4">
                   <button 
                     onClick={() => {
                       setLoggerTime(0);
                       setLoggerRunning(false);
                       setLoggerAthleteId("");
                     }}
                     className="px-8 py-3 rounded-full border border-white/20 text-sm font-bold uppercase tracking-widest hover:bg-white/10 transition-colors"
                   >Discard</button>
                   <button 
                     onClick={saveLoggerTrial}
                     disabled={loggerSaving}
                     className="px-8 py-3 rounded-full bg-white text-black text-sm font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                   >{loggerSaving ? 'Saving...' : 'Save Trial Log'}</button>
                 </div>
               </motion.div>
            )}

            {activeTab === "batch" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto pb-6">
                {!batchStarted ? (
                  // Step A & B: Context Selection
                  <div className="bg-[#15161A] border border-teal-500/20 rounded-3xl p-6 sm:p-10 mt-4 sm:mt-10 shadow-[0_0_40px_rgba(0,163,165,0.05)]">
                    <div className="mb-8 text-center">
                      <div className="w-16 h-16 bg-teal-500/10 text-teal-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-teal-500/30">
                        <ClipboardList className="w-8 h-8" />
                      </div>
                      <h2 className="text-3xl font-display font-light">Batch Setup</h2>
                      <p className="text-text-muted mt-2">Configure rapid entry mode.</p>
                    </div>
                    
                    <div className="space-y-8">
                      {/* Session Date/Time */}
                      <div className="bg-white/5 rounded-xl text-center flex overflow-hidden border border-white/5">
                        <div className="flex-1 px-4 py-3 font-mono text-text-muted text-sm flex items-center justify-center">
                          <LiveClock />
                        </div>
                      </div>

                      {/* Class Selection (Multi-Select) */}
                      <div>
                        <div className="flex justify-between items-end mb-4">
                          <label className="block text-xs font-bold text-teal-400 uppercase tracking-widest">1. Target Classes</label>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-text-muted">{batchSetup.classes.length} selected</span>
                            <button 
                              onClick={() => {
                                if (batchSetup.classes.length === ALL_CLASSES.length) {
                                  setBatchSetup(s => ({...s, classes: []}));
                                } else {
                                  setBatchSetup(s => ({...s, classes: [...ALL_CLASSES]}));
                                }
                              }}
                              className="text-[10px] font-bold uppercase tracking-widest text-teal-500 hover:text-teal-400 transition-colors bg-teal-500/10 px-2 py-1 rounded"
                            >
                              {batchSetup.classes.length === ALL_CLASSES.length ? "Clear All" : "Select All"}
                            </button>
                          </div>
                        </div>

                        <div className="relative">
                          <div 
                             onClick={() => setIsClassDropdownOpen(!isClassDropdownOpen)}
                             className="w-full bg-black/40 border border-white/10 rounded-xl p-3 flex flex-wrap gap-2 items-center cursor-pointer hover:border-white/20 transition-colors min-h-[52px]"
                          >
                              {batchSetup.classes.length === 0 ? (
                                  <span className="text-text-muted text-sm px-2">Select or search classes... (e.g. 8-A)</span>
                              ) : (
                                  <>
                                      {batchSetup.classes.slice(0, 5).map(c => (
                                          <span key={c} className="bg-teal-500 text-black text-[11px] font-bold px-2 py-1 rounded flex items-center justify-center">
                                              {c}
                                          </span>
                                      ))}
                                      {batchSetup.classes.length > 5 && (
                                          <span className="text-xs text-text-muted font-bold px-1">+{batchSetup.classes.length - 5} more</span>
                                      )}
                                  </>
                              )}
                              <div className="ml-auto px-2">
                                  <ChevronRight className={cn("w-4 h-4 text-text-muted transition-transform", isClassDropdownOpen && "rotate-90")} />
                              </div>
                          </div>

                          {/* Dropdown Menu */}
                          {isClassDropdownOpen && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-[#111315] border border-white/10 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] z-50 overflow-hidden">
                                <div className="p-3 border-b border-white/10 flex items-center gap-2 bg-black/20">
                                    <Search className="w-4 h-4 text-text-muted" />
                                    <input 
                                       type="text" 
                                       placeholder="Search classes..."
                                       value={classSearch}
                                       onChange={(e) => setClassSearch(e.target.value)}
                                       className="bg-transparent text-sm font-mono text-white placeholder:text-text-muted outline-none flex-1"
                                       autoFocus
                                    />
                                </div>
                                <div className="max-h-[250px] overflow-y-auto p-2 grid grid-cols-2 lg:grid-cols-3 gap-1">
                                    {ALL_CLASSES.filter(c => c.toLowerCase().includes(classSearch.toLowerCase())).map(g => (
                                        <div key={g} onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleClass(g); }} className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 cursor-pointer group transition-colors">
                                            <div className={cn(
                                                "w-5 h-5 rounded flex items-center justify-center border transition-all shrink-0",
                                                batchSetup.classes.includes(g) ? "bg-teal-500 border-teal-500 text-black shadow-[0_0_10px_rgba(0,163,165,0.3)]" : "border-white/20 group-hover:border-white/40"
                                            )}>
                                                {batchSetup.classes.includes(g) && <svg className="w-3.5 h-3.5" viewBox="0 0 14 14" fill="none"><path d="M11.6666 3.5L5.24992 9.91667L2.33325 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                                            </div>
                                            <span className="text-sm text-white font-medium">{g}</span>
                                        </div>
                                    ))}
                                    {ALL_CLASSES.filter(c => c.toLowerCase().includes(classSearch.toLowerCase())).length === 0 && (
                                        <div className="col-span-full p-6 text-center">
                                          <p className="text-sm text-text-muted mb-1">No classes found</p>
                                          <p className="text-xs text-text-muted/60">Try searching for "{classSearch}"</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Category & Assessment Type Selection */}
                      <div>
                        <label className="block text-xs font-bold text-teal-400 uppercase tracking-widest mb-4">2. Assessment Category</label>
                        <div className="flex overflow-x-auto pb-4 gap-2 mb-2 scrollbar-none">
                          {Object.keys(TEST_CATEGORIES).map(cat => (
                            <button
                              key={cat}
                              onClick={() => setBatchSetup(s => ({...s, category: cat, test: ""}))}
                              className={cn(
                                "px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors border",
                                batchSetup.category === cat ? "bg-white text-black border-white" : "bg-white/5 text-text-muted border-white/5 hover:bg-white/10 hover:text-white"
                              )}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>

                        {batchSetup.category && (
                          <div className="grid grid-cols-2 gap-3 mt-4 animate-in fade-in slide-in-from-top-4">
                            {TEST_CATEGORIES[batchSetup.category as keyof typeof TEST_CATEGORIES].map((t: string) => (
                              <button 
                                key={t} 
                                onClick={() => setBatchSetup(s => ({...s, test: t}))}
                                className={cn(
                                  "py-4 rounded-xl text-sm font-bold transition-all text-center px-2 border",
                                  batchSetup.test === t 
                                    ? "bg-teal-500 text-black border-teal-500 shadow-[0_0_15px_rgba(0,163,165,0.3)]" 
                                    : "bg-white/5 text-white border-white/5 hover:border-white/20 hover:bg-white/10"
                                )}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <button 
                        disabled={batchSetup.classes.length === 0 || !batchSetup.test}
                        onClick={() => {
                            // Step B: Generate Roster
                            const athletesList = athletes.filter(a => batchSetup.classes.includes(a.grade));
                            if (athletesList.length === 0) {
                                alert("No students found in the selected classes. Please import the roster first.");
                                return;
                            }
                            setCurrentBatchAthletes(athletesList);

                            const initialData: Record<number, { score: string; absent: boolean, starred: boolean }> = {};
                            athletesList.forEach(a => {
                                initialData[a.id] = { score: "", absent: false, starred: false };
                            });
                            setBatchData(initialData);
                            setBatchStarted(true);
                        }}
                        className="w-full mt-8 bg-white text-black font-bold uppercase tracking-widest py-5 rounded-2xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-200 transition-colors shadow-lg flex items-center justify-center gap-2"
                      >
                        <Focus className="w-5 h-5" /> Start Logging
                      </button>
                    </div>
                  </div>
                ) : (
                  // Step C: Sequential Entry Mode
                  <div className="space-y-4">
                    {/* Sticky Progress & Context Header */}
                    <div className="flex flex-col gap-3 bg-[#0B0C10]/95 backdrop-blur-md p-4 rounded-2xl border border-teal-500/30 sticky top-[72px] lg:top-0 z-20 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-display font-bold text-xl">{batchSetup.classes.join(', ')}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-[10px] text-teal-400 font-bold uppercase tracking-widest bg-teal-500/10 inline-block px-2 py-0.5 rounded border border-teal-500/20">{batchSetup.test}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                           <div className="text-right">
                             <div className="text-2xl font-display font-bold text-white">
                               {Object.values(batchData as any).filter((d: any) => d.score !== "" || d.absent).length} 
                               <span className="text-text-muted text-sm font-sans mx-1">/</span>
                               <span className="text-text-muted text-lg">{Object.keys(batchData).length}</span>
                             </div>
                             <div className="w-24 h-1.5 bg-white/10 rounded-full mt-1 overflow-hidden ml-auto">
                               <div 
                                 className="h-full bg-teal-500 rounded-full transition-all duration-300" 
                                 style={{ width: `${(Object.values(batchData as any).filter((d: any) => d.score !== "" || d.absent).length / Object.keys(batchData).length) * 100}%` }} 
                               />
                             </div>
                           </div>
                           
                           <button onClick={() => setBatchStarted(false)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-text-muted hover:text-white hover:bg-white/10 transition-colors shrink-0">
                              <Square className="w-4 h-4 fill-current" />
                           </button>
                        </div>
                      </div>

                      {/* Mass Actions */}
                      <div className="flex gap-2 pt-3 border-t border-white/5 overflow-x-auto scrollbar-none">
                        <button onClick={markAllPresent} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-xs font-semibold text-white whitespace-nowrap flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Mark All Present
                        </button>
                        {batchSetup.category === "General" && (
                          <button onClick={() => markAllDefault("Pass")} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-xs font-semibold text-white whitespace-nowrap">
                            All Pass
                          </button>
                        )}
                        {batchSetup.category === "General" && (
                          <button onClick={() => markAllDefault("10")} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-xs font-semibold text-white whitespace-nowrap">
                            All 10
                          </button>
                        )}
                      </div>
                    </div>

                    {/* The Smart Roster List */}
                    <div className="bg-[#15161A] rounded-2xl border border-white/5 overflow-hidden divide-y divide-white/5 shadow-xl">
                       {currentBatchAthletes.map((athlete, idx) => {
                         
                         // Visual Feedback logic based on test type (mocked)
                         let inputColorClass = "border-white/10 text-white focus:border-teal-500 hover:border-white/30";
                         let scoreVal = parseFloat(batchData[athlete.id]?.score);

                         if (inputConfig.type === "time_m_s") {
                             const parts = (batchData[athlete.id]?.score || "").split(':');
                             if (parts.length === 2 && parts[0] && parts[1]) {
                                 scoreVal = parseInt(parts[0]) * 60 + parseInt(parts[1]);
                             } else {
                                 scoreVal = NaN;
                             }
                         }

                         if (inputConfig.type === "bmi") {
                             const parts = (batchData[athlete.id]?.score || "").split('/');
                             if (parts.length === 2 && parts[0] && parts[1]) {
                                 const bmi = parseFloat(parts[1]) / Math.pow(parseFloat(parts[0])/100, 2);
                                 if (!isNaN(bmi)) {
                                     if (bmi >= 18.5 && bmi <= 25) inputColorClass = "border-teal-500 text-teal-400 bg-teal-500/10 focus:border-teal-400 shadow-[0_0_15px_rgba(0,163,165,0.2)]";
                                     else inputColorClass = "border-yellow-500 text-yellow-400 bg-yellow-500/10 focus:border-yellow-400";
                                 }
                             }
                         } else if (!isNaN(scoreVal) && inputConfig.type !== "toggle") {
                             if (inputConfig.feedbackMode === 'lower_is_better') {
                                 let greenT = 13.0, yellowT = 15.0; // Sprints
                                 if (inputConfig.type === "time_m_s") { greenT = 120; yellowT = 180; }
                                 if (scoreVal <= greenT) inputColorClass = "border-teal-500 text-teal-400 bg-teal-500/10 focus:border-teal-400 shadow-[0_0_15px_rgba(0,163,165,0.2)]";
                                 else if (scoreVal <= yellowT) inputColorClass = "border-yellow-500 text-yellow-400 bg-yellow-500/10 focus:border-yellow-400";
                                 else inputColorClass = "border-red-500 text-red-400 bg-red-500/10 focus:border-red-400";
                             } else {
                                 let greenT = 60, yellowT = 40;
                                 if (inputConfig.type === "stepper") { greenT = inputConfig.max === 10 ? 8 : 20; yellowT = inputConfig.max === 10 ? 5 : 10; }
                                 else if (inputConfig.type === "distance_m") { greenT = 5.0; yellowT = 3.0; }
                                 else if (inputConfig.type === "distance_cm") { greenT = 50; yellowT = 30; }
                                 else if (inputConfig.type === "reps") { greenT = 30; yellowT = 15; }
                                 else if (inputConfig.type === "speed_kmh") { greenT = 100; yellowT = 80; }
                                 else if (inputConfig.type === "time_m_s") { greenT = 120; yellowT = 60; }
                                 if (scoreVal >= greenT) inputColorClass = "border-teal-500 text-teal-400 bg-teal-500/10 focus:border-teal-400 shadow-[0_0_15px_rgba(0,163,165,0.2)]";
                                 else if (scoreVal >= yellowT) inputColorClass = "border-yellow-500 text-yellow-400 bg-yellow-500/10 focus:border-yellow-400";
                                 else inputColorClass = "border-red-500 text-red-400 bg-red-500/10 focus:border-red-400";
                             }
                         }

                         // Determine input mode
                         const isDecimal = ["time_m_s", "time_s", "distance_m", "speed_kmh"].includes(inputConfig.type as string);

                         return (
                           <div key={athlete.id} className={cn(
                               "p-4 sm:p-5 flex items-center justify-between gap-3 transition-all duration-300 relative",
                               batchData[athlete.id]?.absent ? "opacity-40 grayscale bg-black/40" : "opacity-100 bg-transparent hover:bg-white/[0.02]"
                           )}>
                             {/* Scout Tag - Star */}
                             <button
                               onClick={() => setBatchData(s => ({...s, [athlete.id]: { ...s[athlete.id], starred: !s[athlete.id].starred }}))}
                               className="absolute -left-2 top-1/2 -translate-y-1/2 p-2 hidden sm:block"
                             >
                                <Star className={cn("w-5 h-5 transition-colors duration-300", batchData[athlete.id]?.starred ? "fill-yellow-400 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]" : "text-transparent")} />
                             </button>

                             <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                               <button 
                                 onClick={() => setBatchData(s => ({...s, [athlete.id]: { ...s[athlete.id], starred: !s[athlete.id].starred }}))}
                                 className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/40 border border-white/5 text-text-muted flex items-center justify-center font-mono font-bold shrink-0 text-sm hover:border-yellow-400/50 transition-colors"
                               >
                                 {batchData[athlete.id]?.starred ? <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" /> : idx + 1}
                               </button>
                               <div className="truncate">
                                 <div className="font-bold text-sm sm:text-base truncate flex items-center gap-2">
                                     {athlete.name}
                                     {batchData[athlete.id]?.starred && <Star className="w-3 h-3 sm:hidden fill-yellow-400 text-yellow-400" />}
                                 </div>
                                 <div className="text-[10px] sm:text-xs text-text-muted mt-0.5 flex gap-2">
                                    <span>ID:{athlete.id.toString().padStart(4, '0')}</span>
                                    {athlete.lastScore && <span className="text-white/40">Last: {athlete.lastScore}</span>}
                                 </div>
                               </div>
                             </div>
                             
                             <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                               {/* Absent Toggle */}
                               <button 
                                 onClick={() => setBatchData(s => ({...s, [athlete.id]: { ...s[athlete.id], absent: !s[athlete.id].absent, score: "" }}))}
                                 className={cn(
                                     "w-10 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center border transition-all",
                                     batchData[athlete.id]?.absent 
                                      ? "bg-red-500/20 border-red-500/50 text-red-400 shadow-[inset_0_0_10px_rgba(239,68,68,0.2)]" 
                                      : "bg-white/5 border-white/5 text-text-muted hover:bg-white/10 hover:text-white"
                                 )}
                               >
                                 <span className="text-[10px] sm:text-xs uppercase font-bold tracking-widest">{batchData[athlete.id]?.absent ? 'ABS' : 'AB'}</span>
                               </button>
                               
                               {/* Score Input */}
                               {inputConfig.type === "toggle" ? (
                                   <div className="flex bg-black/40 border border-white/10 rounded-xl overflow-hidden h-11 sm:h-12 w-28 sm:w-36 shrink-0">
                                      <button 
                                         disabled={batchData[athlete.id]?.absent}
                                         onClick={() => setBatchData(s => ({...s, [athlete.id]: { ...s[athlete.id], score: "Pass" }}))}
                                         className={cn("flex-1 text-xs font-bold transition-colors", batchData[athlete.id]?.score === "Pass" ? "bg-teal-500 text-black shadow-[inset_0_0_10px_rgba(0,0,0,0.2)]" : "text-text-muted hover:text-white", batchData[athlete.id]?.absent && "cursor-not-allowed")}
                                      >Pass</button>
                                      <button 
                                          disabled={batchData[athlete.id]?.absent}
                                          onClick={() => setBatchData(s => ({...s, [athlete.id]: { ...s[athlete.id], score: "Fail" }}))}
                                          className={cn("flex-1 text-xs font-bold transition-colors border-l border-white/10", batchData[athlete.id]?.score === "Fail" ? "bg-red-500 text-white shadow-[inset_0_0_10px_rgba(0,0,0,0.2)]" : "text-text-muted hover:text-white", batchData[athlete.id]?.absent && "cursor-not-allowed")}
                                      >Fail</button>
                                   </div>
                               ) : inputConfig.type === "stepper" ? (
                                   <div className={cn("flex items-center bg-black/40 border-2 rounded-xl h-11 sm:h-12 w-32 sm:w-40 shrink-0 overflow-hidden transition-all", inputColorClass, batchData[athlete.id]?.absent && "opacity-50 grayscale cursor-not-allowed")}>
                                      <button 
                                          disabled={batchData[athlete.id]?.absent}
                                          onClick={() => {
                                              const curr = parseInt(batchData[athlete.id]?.score) || 0;
                                              if (curr > 0) setBatchData(s => ({...s, [athlete.id]: { ...s[athlete.id], score: String(curr - 1) }}));
                                          }}
                                          className="w-10 sm:w-12 h-full flex items-center justify-center text-text-muted hover:text-white hover:bg-white/5 active:bg-white/10 text-lg transition-colors disabled:pointer-events-none"
                                      >-</button>
                                      <div className="flex-1 text-center font-mono text-lg sm:text-xl text-white">{batchData[athlete.id]?.score || "0"}</div>
                                      <button 
                                          disabled={batchData[athlete.id]?.absent}
                                          onClick={() => {
                                              const curr = parseInt(batchData[athlete.id]?.score) || 0;
                                              if (inputConfig.max === undefined || curr < inputConfig.max) {
                                                  setBatchData(s => ({...s, [athlete.id]: { ...s[athlete.id], score: String(curr + 1) }}));
                                              }
                                          }}
                                          className="w-10 sm:w-12 h-full flex items-center justify-center text-text-muted hover:text-white hover:bg-white/5 active:bg-white/10 text-lg transition-colors disabled:pointer-events-none border-l border-white/5 leading-none px-2"
                                      >+</button>
                                   </div>
                               ) : inputConfig.type === "bmi" ? (
                                   <div className="flex items-center gap-1 shrink-0">
                                       <input
                                          id={`score-input-${idx}-0`}
                                          disabled={batchData[athlete.id]?.absent}
                                          type="tel"
                                          placeholder="cm"
                                          value={batchData[athlete.id]?.score.split('/')[0] || ""}
                                          onChange={(e) => {
                                             const w = batchData[athlete.id]?.score.split('/')[1] || "";
                                             setBatchData(s => ({...s, [athlete.id]: { ...s[athlete.id], score: `${e.target.value.replace(/[^0-9]/g, '')}/${w}` }}));
                                          }}
                                          onKeyDown={(e) => {
                                              if (e.key === "Enter") {
                                                  e.preventDefault();
                                                  const nextInput = document.getElementById(`score-input-${idx}-1`);
                                                  if (nextInput) nextInput.focus();
                                              }
                                          }}
                                          className={cn("w-14 sm:w-16 h-11 sm:h-12 rounded-xl px-1 text-sm sm:text-base font-mono text-center outline-none transition-all placeholder:text-text-muted/40 border-2 bg-black/40", inputColorClass, batchData[athlete.id]?.absent && "opacity-50 cursor-not-allowed grayscale")}
                                       />
                                       <span className="text-text-muted text-xs font-bold">/</span>
                                       <input
                                          id={`score-input-${idx}-1`}
                                          disabled={batchData[athlete.id]?.absent}
                                          type="tel"
                                          placeholder="kg"
                                          value={batchData[athlete.id]?.score.split('/')[1] || ""}
                                          onChange={(e) => {
                                             const h = batchData[athlete.id]?.score.split('/')[0] || "";
                                             setBatchData(s => ({...s, [athlete.id]: { ...s[athlete.id], score: `${h}/${e.target.value.replace(/[^0-9.]/g, '')}` }}));
                                          }}
                                          onKeyDown={(e) => {
                                              if (e.key === "Enter") {
                                                  e.preventDefault();
                                                  const nextInput = document.getElementById(`score-input-${idx + 1}-0`);
                                                  if (nextInput) {
                                                      nextInput.focus();
                                                  } else {
                                                      const syncBtn = document.getElementById("sync-trials-btn");
                                                      if (syncBtn) {
                                                          syncBtn.scrollIntoView({ behavior: 'smooth' });
                                                          syncBtn.focus();
                                                      }
                                                  }
                                              }
                                          }}
                                          className={cn("w-14 sm:w-16 h-11 sm:h-12 rounded-xl px-1 text-sm sm:text-base font-mono text-center outline-none transition-all placeholder:text-text-muted/40 border-2 bg-black/40", inputColorClass, batchData[athlete.id]?.absent && "opacity-50 cursor-not-allowed grayscale")}
                                       />
                                   </div>
                               ) : (
                                   <div className="relative shrink-0 flex items-center">
                                       <input 
                                         id={`score-input-${idx}-0`}
                                         disabled={batchData[athlete.id]?.absent}
                                         type={["time_m_s", "time_s", "distance_m", "speed_kmh"].includes(inputConfig.type as string) ? "text" : "tel"} 
                                         inputMode={["time_m_s", "time_s", "distance_m"].includes(inputConfig.type as string) ? "decimal" : "numeric"}
                                         placeholder={inputConfig.placeholder} 
                                         value={batchData[athlete.id]?.score || ""}
                                         onChange={(e) => {
                                            let val = e.target.value;
                                            if (inputConfig.type === "time_m_s") {
                                                val = val.replace(/[^0-9:]/g, '');
                                            } else if (["time_s", "distance_m"].includes(inputConfig.type as string)) {
                                                val = val.replace(/[^0-9.]/g, '');
                                            } else {
                                                val = val.replace(/[^0-9]/g, '');
                                            }
                                            setBatchData(s => ({...s, [athlete.id]: { ...s[athlete.id], score: val }}));
                                         }}
                                         onKeyDown={(e) => {
                                              if (e.key === "Enter") {
                                                  e.preventDefault();
                                                  const nextInput = document.getElementById(`score-input-${idx + 1}-0`);
                                                  if (nextInput) {
                                                      nextInput.focus();
                                                  } else {
                                                      const syncBtn = document.getElementById("sync-trials-btn");
                                                      if (syncBtn) {
                                                          syncBtn.scrollIntoView({ behavior: 'smooth' });
                                                          syncBtn.focus();
                                                      }
                                                  }
                                              }
                                         }}
                                         className={cn(
                                             "w-24 sm:w-36 h-11 sm:h-12 rounded-xl px-2 sm:px-4 text-lg sm:text-xl font-mono text-center outline-none transition-all placeholder:text-text-muted/20 border-2 bg-black/40",
                                             inputColorClass,
                                             batchData[athlete.id]?.absent && "opacity-50 cursor-not-allowed grayscale"
                                         )}
                                       />
                                       <div className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none text-white/40">
                                           {inputConfig.unit && <span className="text-[10px] uppercase font-bold text-text-muted">{inputConfig.unit}</span>}
                                       </div>
                                   </div>
                               )}
                             </div>
                           </div>
                         )
                       })}
                    </div>
                    
                    {/* Sync Button */}
                    <div className="pt-8 pb-12 lg:pb-0 mt-4">
                      <button 
                        onClick={() => {
                            const trials = Object.entries(batchData as any)
                                .filter(([_, data]: [string, any]) => data.score !== "" || data.absent)
                                .map(([idStr, data]: [string, any]) => {
                                    return {
                                        athlete_id: idStr,
                                        category: batchSetup.category,
                                        test_name: batchSetup.test,
                                        score_value: !isNaN(parseFloat(data.score)) ? parseFloat(data.score) : 0,
                                        score_formatted: data.score + (inputConfig.unit && inputConfig.unit !== "pts" ? ` ${inputConfig.unit}` : ""),
                                        starred: data.starred || false,
                                        absent: data.absent || false,
                                    };
                                });

                            if (trials.length > 0) {
                                import('../services/db').then(({ syncTrials, fetchAthletes }) => {
                                    syncTrials(trials)
                                        .then(() => {
                                            const count = trials.filter(t => !t.absent).length;
                                            alert(`Successfully synced ${count} trial records to the database.`);
                                            return fetchAthletes();
                                        })
                                        .then(data => {
                                            setAthletes(data);
                                            setBatchStarted(false);
                                            setBatchSetup({ classes: [], category: "Athletics", test: "" });
                                            setBatchData({});
                                        })
                                        .catch(err => {
                                            console.error("Sync error", err);
                                            alert("Failed to sync trials to database.");
                                        });
                                });
                            } else {
                                setBatchStarted(false);
                                setBatchSetup({ classes: [], category: "Athletics", test: "" });
                            }
                        }}
                        id="sync-trials-btn"
                        className="w-full h-16 sm:h-18 rounded-2xl bg-teal-500 text-black text-lg font-bold uppercase tracking-widest shadow-[0_10px_40px_rgba(0,163,165,0.3)] border border-teal-400/50 hover:bg-teal-400 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                      >
                        <Zap className="w-6 h-6 fill-current" />
                        Sync All Trials
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

             {activeTab === "leaderboard" && (
                <LeaderboardTab 
                  athletes={athletes}
                  leaderboardFilter={leaderboardFilter}
                  setLeaderboardFilter={setLeaderboardFilter}
                  leaderboardSortBy={leaderboardSortBy}
                  setLeaderboardSortBy={setLeaderboardSortBy}
                  leaderboardSortOrder={leaderboardSortOrder}
                  setLeaderboardSortOrder={setLeaderboardSortOrder}
                  selectAthlete={selectAthlete}
                />
             )}

             {activeTab === "roster" && (
                <RosterTab 
                  athletes={athletes}
                  rosterSearchQuery={rosterSearchQuery}
                  setRosterSearchQuery={setRosterSearchQuery}
                  fileInputRef={fileInputRef}
                  selectAthlete={selectAthlete}
                />
            )}

            {activeTab === "settings" && (
                <SettingsTab 
                  setAthletes={setAthletes}
                  fileInputRef={fileInputRef}
                />
            )}

          </div>
        </div>

        {selectedAthlete && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 pb-20 sm:pb-6">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedAthlete(null)} />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              className="relative w-full max-w-2xl bg-[#111315] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between sticky top-0 bg-[#111315]/90 backdrop-blur z-10">
                 <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-full bg-primary-container text-black font-bold flex items-center justify-center text-xl shrink-0">
                         {selectedAthlete?.name?.charAt(0) || '?'}
                     </div>
                     <div className="min-w-0">
                         <h2 className="text-xl font-bold truncate">{selectedAthlete?.name || 'Unknown Athlete'}</h2>
                         <p className="text-sm text-text-muted truncate">ID: {selectedAthlete?.id || 'N/A'} • Grade: {selectedAthlete?.grade || 'N/A'} • Age: {selectedAthlete?.age || 'N/A'}</p>
                     </div>
                 </div>
                 <button onClick={() => setSelectedAthlete(null)} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-white">
                    <Zap className="w-5 h-5 rotate-45" /> {/* Use Zap as a cross or import X from lucide wait, I'll just use a text X for now if X isn't imported */}
                 </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-8 flex-1">
                 {/* Stats */}
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-black/30 border border-white/5 p-4 rounded-2xl">
                       <p className="text-xs text-text-muted font-bold uppercase tracking-widest mb-1">Total Score</p>
                       <p className="text-2xl font-mono text-primary-container">{selectedAthlete.score}</p>
                    </div>
                    <div className="bg-black/30 border border-white/5 p-4 rounded-2xl">
                       <p className="text-xs text-text-muted font-bold uppercase tracking-widest mb-1">Trials Count</p>
                       <p className="text-2xl font-mono text-white">{studentTrials.length}</p>
                    </div>
                    <div className="bg-black/30 border border-white/5 p-4 rounded-2xl">
                       <p className="text-xs text-text-muted font-bold uppercase tracking-widest mb-1">Avg Score</p>
                       <p className="text-2xl font-mono text-white">{studentTrials.length > 0 ? (studentTrials.reduce((a, b) => a + (b.score_value || 0), 0) / studentTrials.length).toFixed(1) : "0"}</p>
                    </div>
                    <div className="bg-black/30 border border-white/5 p-4 rounded-2xl">
                       <p className="text-xs text-text-muted font-bold uppercase tracking-widest mb-1">Badges</p>
                       <p className="text-2xl font-mono text-white">{selectedAthlete.badges?.length || 0}</p>
                    </div>
                 </div>

                 {/* Player Biography */}
                 <div className="bg-black/30 border border-white/5 p-5 rounded-2xl">
                     <div className="flex items-center justify-between mb-4">
                         <h3 className="font-bold text-sm uppercase tracking-widest text-text-muted">Personal Details & Biography</h3>
                         {savingBiography && <span className="text-xs text-teal-400 animate-pulse">Saving...</span>}
                     </div>
                     <textarea
                         value={editedBiography}
                         onChange={(e) => setEditedBiography(e.target.value)}
                         onBlur={async () => {
                             if (editedBiography !== selectedAthlete.biography) {
                                 setSavingBiography(true);
                                 try {
                                     const { updateAthleteBiography } = await import('../services/db');
                                     await updateAthleteBiography(selectedAthlete.id, editedBiography);
                                     setSelectedAthlete({ ...selectedAthlete, biography: editedBiography });
                                     setAthletes((prev) => prev.map(a => a.id === selectedAthlete.id ? { ...a, biography: editedBiography } : a));
                                 } catch (error) {
                                     console.error("Failed to save biography", error);
                                 } finally {
                                     setSavingBiography(false);
                                 }
                             }
                         }}
                         placeholder="Add detailed notes about the athlete's strengths, weaknesses, and potential..."
                         className="w-full h-32 bg-[#15161A] border border-white/10 rounded-xl p-4 text-sm text-white placeholder-white/30 focus:border-primary-container/50 outline-none transition-colors resize-none shadow-inner"
                     />
                 </div>

                 {/* Athlete Account Link (Student Email) */}
                 <div className="bg-black/30 border border-white/5 p-5 rounded-2xl">
                     <div className="flex items-center justify-between mb-2">
                         <h3 className="font-bold text-sm uppercase tracking-widest text-text-muted">Student Login Access</h3>
                         {savingStudentEmail && <span className="text-xs text-teal-400 animate-pulse">Saving...</span>}
                     </div>
                     <p className="text-xs text-text-muted mb-4">Enter the athlete's email address below to allow them to view this profile when they log in.</p>
                     <input
                         type="email"
                         value={editedStudentEmail}
                         onChange={(e) => setEditedStudentEmail(e.target.value)}
                         onBlur={async () => {
                             if (editedStudentEmail !== selectedAthlete.student_email) {
                                 setSavingStudentEmail(true);
                                 try {
                                     const { updateAthleteEmail } = await import('../services/db');
                                     await updateAthleteEmail(selectedAthlete.id, editedStudentEmail);
                                     setSelectedAthlete({ ...selectedAthlete, student_email: editedStudentEmail });
                                     setAthletes((prev) => prev.map(a => a.id === selectedAthlete.id ? { ...a, student_email: editedStudentEmail } : a));
                                 } catch (error) {
                                     console.error("Failed to save student email", error);
                                 } finally {
                                     setSavingStudentEmail(false);
                                 }
                             }
                         }}
                         placeholder="athlete@example.com"
                         className="w-full bg-[#15161A] border border-white/10 rounded-xl p-3 text-sm text-white placeholder-white/30 focus:border-primary-container/50 outline-none transition-colors shadow-inner"
                     />
                 </div>

                 {/* Graph */}
                 {studentTrials.length > 0 ? (
                 <div className="bg-black/30 border border-white/5 p-5 rounded-2xl">
                    <h3 className="font-bold text-sm mb-4 uppercase tracking-widest text-text-muted">Performance Trend</h3>
                    <div className="h-[200px] w-full">
                       <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={studentTrials} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                           <defs>
                             <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.3}/>
                               <stop offset="95%" stopColor="#00E5FF" stopOpacity={0}/>
                             </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                           <XAxis dataKey="created_at" tickFormatter={(val) => new Date(val).toLocaleDateString([], { month: 'short', day: 'numeric' })} stroke="rgba(255,255,255,0.2)" fontSize={10} tickMargin={10} axisLine={false} tickLine={false} />
                           <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} axisLine={false} tickLine={false} />
                           <Tooltip 
                             contentStyle={{ backgroundColor: '#111315', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                             labelFormatter={(lbl) => new Date(lbl).toLocaleDateString()}
                           />
                           <Area type="monotone" dataKey="score_value" stroke="#00E5FF" strokeWidth={2} fillOpacity={1} fill="url(#colorScore)" />
                         </AreaChart>
                       </ResponsiveContainer>
                    </div>
                 </div>
                 ) : (
                    <div className="bg-black/30 border border-white/5 p-10 rounded-2xl text-center text-text-muted">
                        <Timer className="w-8 h-8 opacity-50 mx-auto mb-3" />
                        No trials recorded yet.
                    </div>
                 )}

                 {/* History */}
                 {studentTrials.length > 0 && (
                     <div className="space-y-3">
                         <h3 className="font-bold text-sm mb-4 uppercase tracking-widest text-text-muted">Recent Trials</h3>
                         {studentTrials.slice().reverse().map(trial => (
                            <div key={trial.id} className="flex items-center justify-between p-3 border border-white/5 rounded-xl bg-white/5">
                               <div>
                                   <div className="font-bold text-sm">{trial.test_name}</div>
                                   <div className="text-xs text-text-muted">{new Date(trial.created_at).toLocaleString()}</div>
                               </div>
                               <div className="text-right">
                                   <div className="font-mono font-bold text-primary-container">{trial.score_formatted}</div>
                                   <div className="text-xs text-text-muted">{trial.category}</div>
                               </div>
                            </div>
                         ))}
                     </div>
                 )}
              </div>
            </motion.div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="fixed lg:hidden bottom-0 left-0 right-0 p-4 z-50 pointer-events-none pb-safe">
        <nav className="pointer-events-auto bg-[#15161A]/80 backdrop-blur-2xl border border-white/10 rounded-3xl px-2 py-2 flex items-center justify-around shadow-[0_20px_40px_rgba(0,0,0,0.5)] max-w-sm mx-auto">
          {[
            { id: "overview", label: "Home", icon: Home },
            { id: "roster", label: "Athletes", icon: Users },
            { id: "leaderboard", label: "Leaderboard", icon: BarChart2 },
            { id: "settings", label: "Settings", icon: Settings },
          ].map((item) => {
            const isActive = activeTab === item.id || 
                             (item.id === 'overview' && (activeTab === 'batch' || activeTab === 'logger'));
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "relative flex flex-col items-center justify-center p-2 rounded-2xl w-[72px] transition-all duration-300",
                  isActive ? "text-teal-400" : "text-text-muted hover:text-white"
                )}
              >
                {isActive && (
                  <motion.div 
                    layoutId="mobile-nav-indicator"
                    className="absolute inset-0 bg-teal-500/10 rounded-2xl border border-teal-500/20"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <item.icon className={cn("w-6 h-6 relative z-10 transition-transform duration-300", isActive && "scale-110 fill-current/20")} />
                <span className={cn("text-[9px] font-bold uppercase tracking-widest mt-1.5 relative z-10 transition-all duration-300", isActive ? "opacity-100" : "opacity-70")}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </motion.div>
  );
}

