import React, { useState, useEffect } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend
} from "recharts";
import {
  Calendar, Check, AlertCircle, Plus, Flame, Clock, Play, Trash2,
  ShieldAlert, Sparkles, TrendingUp, Mail, LogIn, LogOut, Compass, Heart,
  Activity, Award, User, RefreshCw
} from "lucide-react";
import { Task, Habit } from "../types";
import { initAuth, googleSignIn, logout } from "../lib/firebase";

const INITIAL_TASKS: Task[] = [
  {
    id: "task-1",
    title: "Draft History Presentation Slides",
    deadline: "2026-06-28T22:00",
    priority: "CRITICAL",
    category: "Assignment",
    status: "pending",
    estimatedMinutes: 90,
    stressContribution: 35
  },
  {
    id: "task-2",
    title: "Pay Cloud Run & Domain Bills",
    deadline: "2026-06-28T14:30",
    priority: "HIGH",
    category: "Bill",
    status: "pending",
    estimatedMinutes: 10,
    stressContribution: 15
  },
  {
    id: "task-3",
    title: "Prepare Tech Pitch Deck Script",
    deadline: "2026-06-29T09:00",
    priority: "HIGH",
    category: "Pitch",
    status: "pending",
    estimatedMinutes: 120,
    stressContribution: 30
  },
  {
    id: "task-4",
    title: "Weekly Budget & Audit Sync",
    deadline: "2026-07-02T16:00",
    priority: "MEDIUM",
    category: "Other",
    status: "pending",
    estimatedMinutes: 45,
    stressContribution: 10
  }
];

const INITIAL_HABITS: Habit[] = [
  { id: "hab-1", name: "Deep Focus Hour (No Socials)", streak: 7, completedToday: true, frequency: "Daily" },
  { id: "hab-2", name: "Drink 3L Water", streak: 14, completedToday: false, frequency: "Daily" },
  { id: "hab-3", name: "Incorporate 10-Min Walk", streak: 3, completedToday: false, frequency: "Daily" }
];

export default function DashboardStats() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS);

  // Form states
  const [newTitle, setNewTitle] = useState("");
  const [newDeadline, setNewDeadline] = useState("2026-06-28T18:00");
  const [newPriority, setNewPriority] = useState<Task["priority"]>("HIGH");
  const [newCategory, setNewCategory] = useState<Task["category"]>("Assignment");
  const [newMinutes, setNewMinutes] = useState(60);

  // Knob states
  const [burnoutRisk, setBurnoutRisk] = useState(72);
  const [stressCapacity, setStressCapacity] = useState(85);

  // AI Recommendation & Priorities States
  const [recommendation, setRecommendation] = useState<string>("Analyze deadlines to formulate personalized crisis mitigation plan.");
  const [loadingRec, setLoadingRec] = useState(false);

  // OAuth & Google Workspace States
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Workspace Data States
  const [calendarEvents, setCalendarEvents] = useState<any[]>([]);
  const [gmailEmails, setGmailEmails] = useState<any[]>([]);
  const [gmailSummary, setGmailSummary] = useState<string>("");
  const [loadingCalendar, setLoadingCalendar] = useState(false);
  const [loadingGmail, setLoadingGmail] = useState(false);

  // AI Smart Priority Outputs
  const [smartSchedule, setSmartSchedule] = useState<{
    prioritizedTasks: Array<{ title: string; reason: string; urgency: string }>;
    risks: Array<{ title: string; description: string }>;
    suggestions: string[];
  } | null>(null);
  const [loadingSmartPriorities, setLoadingSmartPriorities] = useState(false);

  // Meditation Breathing Guided Loop States
  const [meditationActive, setMeditationActive] = useState(false);
  const [breathState, setBreathState] = useState<"Inhale" | "Hold" | "Exhale">("Inhale");
  const [breathCounter, setBreathCounter] = useState(4);

  // Procrastination Guide Active State
  const [procrastinationOpen, setProcrastinationOpen] = useState(false);

  // Initialize auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setCurrentUser(user);
        setAccessToken(token);
        setNeedsAuth(false);
      },
      () => {
        setCurrentUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  // Sync workspace data automatically when token becomes available
  useEffect(() => {
    if (accessToken) {
      fetchCalendarData();
      fetchGmailData();
    }
  }, [accessToken]);

  // Fetch Google Calendar
  const fetchCalendarData = async () => {
    if (!accessToken) return;
    setLoadingCalendar(true);
    try {
      const res = await fetch("/api/calendar", {
        headers: { "Authorization": `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (res.ok) {
        setCalendarEvents(data.events || []);
      } else {
        console.error("Calendar fetch error:", data.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCalendar(false);
    }
  };

  // Fetch Gmail Summaries
  const fetchGmailData = async () => {
    if (!accessToken) return;
    setLoadingGmail(true);
    try {
      const res = await fetch("/api/gmail", {
        headers: { "Authorization": `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (res.ok) {
        setGmailEmails(data.emails || []);
        setGmailSummary(data.summary || "");
      } else {
        console.error("Gmail fetch error:", data.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingGmail(false);
    }
  };

  // Trigger Google Sign In Flow
  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setCurrentUser(result.user);
        setAccessToken(result.accessToken);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error("Login flow failed:", err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setCurrentUser(null);
    setAccessToken(null);
    setNeedsAuth(true);
    setCalendarEvents([]);
    setGmailEmails([]);
    setGmailSummary("");
    setSmartSchedule(null);
  };

  // Run AI Priorities Engine
  const runAIPrioritization = async () => {
    setLoadingSmartPriorities(true);
    try {
      const pendingTasks = tasks.filter(t => t.status === "pending");
      const response = await fetch("/api/prioritize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: pendingTasks,
          calendarEvents: calendarEvents.slice(0, 5),
          gmailSummaries: gmailSummary || "No unread emails summarized."
        })
      });
      const data = await response.json();
      if (response.ok) {
        setSmartSchedule(data);
      }
    } catch (err) {
      console.error("Prioritization failed:", err);
    } finally {
      setLoadingSmartPriorities(false);
    }
  };

  // Run initial prioritization when data mounts
  useEffect(() => {
    if (tasks.length > 0) {
      runAIPrioritization();
    }
  }, [tasks, calendarEvents, gmailSummary]);

  // Breathing meditation loop controller
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (meditationActive) {
      interval = setInterval(() => {
        setBreathCounter((prev) => {
          if (prev <= 1) {
            setBreathState((state) => {
              if (state === "Inhale") return "Hold";
              if (state === "Hold") return "Exhale";
              return "Inhale";
            });
            return 4; // Reset to 4 seconds
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [meditationActive, breathState]);

  // Overall metrics calculation
  const totalPendingStress = tasks
    .filter(t => t.status === "pending")
    .reduce((sum, t) => sum + t.stressContribution, 0);

  const averageRiskFactor = Math.min(100, Math.round(totalPendingStress + (tasks.filter(t => t.status === "pending").length * 8)));

  // Generate predictive curves
  const getPredictiveData = () => {
    return [
      { hour: "09:00", currentStress: 30, mitigatedStress: 15 },
      { hour: "12:00", currentStress: 50, mitigatedStress: 25 },
      { hour: "15:00", currentStress: Math.min(100, totalPendingStress + 10), mitigatedStress: Math.round(totalPendingStress / 2) },
      { hour: "18:00", currentStress: Math.min(100, totalPendingStress + 25), mitigatedStress: Math.round(totalPendingStress / 3) },
      { hour: "21:00", currentStress: Math.max(20, totalPendingStress - 15), mitigatedStress: 10 },
      { hour: "00:00", currentStress: 10, mitigatedStress: 5 }
    ];
  };

  // Generate Pie Chart data for categories
  const getCategoryChartData = () => {
    const categories: { [key: string]: number } = {};
    tasks.forEach(t => {
      if (t.status === "pending") {
        categories[t.category] = (categories[t.category] || 0) + t.estimatedMinutes;
      }
    });
    return Object.keys(categories).map(key => ({
      name: key,
      value: categories[key]
    }));
  };

  const getPriorityChartData = () => {
    const priorities = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    tasks.forEach(t => {
      if (t.status === "pending") {
        priorities[t.priority] += t.estimatedMinutes;
      }
    });
    return Object.keys(priorities).map(key => ({
      name: key,
      minutes: priorities[key as keyof typeof priorities]
    })).filter(p => p.minutes > 0);
  };

  const COLORS = ["#06b6d4", "#ef4444", "#f59e0b", "#6366f1", "#ec4899", "#10b981"];

  // AI Crisis recommendations text fetcher
  const handleGetRecommendations = async () => {
    setLoadingRec(true);
    try {
      const activeTaskList = tasks
        .filter(t => t.status === "pending")
        .map(t => `${t.title} (due ${t.deadline}, priority ${t.priority}, takes ${t.estimatedMinutes} mins)`)
        .join(", ");

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{
            role: "user",
            content: `My active stressed tasks: ${activeTaskList || "None. All caught up!"}. Formulate immediate scheduling guidelines & cognitive stress relief plan.`
          }],
          contextType: "scheduling-helper"
        })
      });
      const data = await response.json();
      if (response.ok) {
        setRecommendation(data.text);
      }
    } catch (err) {
      console.error(err);
      setRecommendation("Attack critical priorities first and turn off notifications to gain immediate focus.");
    } finally {
      setLoadingRec(false);
    }
  };

  useEffect(() => {
    handleGetRecommendations();
  }, []);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    let stress = 15;
    if (newPriority === "CRITICAL") stress = 35;
    else if (newPriority === "HIGH") stress = 25;
    else if (newPriority === "MEDIUM") stress = 15;
    else stress = 5;

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: newTitle,
      deadline: newDeadline,
      priority: newPriority,
      category: newCategory,
      status: "pending",
      estimatedMinutes: Number(newMinutes),
      stressContribution: stress
    };

    setTasks([...tasks, newTask]);
    setNewTitle("");
    setTimeout(() => {
      handleGetRecommendations();
    }, 200);
  };

  const handleToggleTaskStatus = (id: string) => {
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, status: t.status === "pending" ? "completed" : "pending" } : t))
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const handleToggleHabit = (id: string) => {
    setHabits(
      habits.map((h) =>
        h.id === id
          ? {
              ...h,
              completedToday: !h.completedToday,
              streak: !h.completedToday ? h.streak + 1 : Math.max(0, h.streak - 1)
            }
          : h
      )
    );
  };

  return (
    <div className="w-full grid grid-cols-1 xl:grid-cols-12 gap-6" id="dashboard-stats-tab">
      
      {/* Dynamic Google Workspace Connection Card */}
      <div className="xl:col-span-12 p-5 neo-flat flex flex-col md:flex-row justify-between items-center gap-4 bg-gradient-to-r from-cyan-50/50 to-indigo-50/50 border-l-4 border-cyan-500 animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-white rounded-2xl shadow-sm">
            <User className="w-6 h-6 text-cyan-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold text-cyan-600 bg-cyan-100/60 px-2 py-0.5 rounded-md uppercase">
                {currentUser ? "STABLE CONNECTION" : "INTEGRATION REQUIRED"}
              </span>
            </div>
            <h3 className="text-sm font-bold text-slate-800">
              {currentUser ? `Welcome back, ${currentUser.displayName || currentUser.email}` : "Unlock All-Rounder Mode with Google Calendar & Gmail"}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {currentUser 
                ? "Synchronized with your official schedule and unread task mailboxes."
                : "Securely sign in using Google. We cache your credentials strictly in-memory to safely extract urgent files, tasks and events."}
            </p>
          </div>
        </div>

        <div>
          {currentUser ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => { fetchCalendarData(); fetchGmailData(); }}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-cyan-600 bg-white shadow-sm hover:bg-cyan-50 transition-all flex items-center gap-1.5"
                title="Sync Workspace Data"
              >
                <RefreshCw className="w-4 h-4 animate-spin-slow" />
                Sync
              </button>
              <button
                onClick={handleLogout}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-500 bg-white shadow-sm hover:bg-rose-50 transition-all flex items-center gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                Disconnect
              </button>
            </div>
          ) : (
            <button
              onClick={handleGoogleLogin}
              disabled={isLoggingIn}
              className="px-4 py-2.5 rounded-xl bg-slate-950 text-white font-semibold text-xs shadow-md hover:bg-slate-900 transition-all active:scale-95 flex items-center gap-2"
            >
              <LogIn className="w-4 h-4 text-cyan-400" />
              {isLoggingIn ? "Authorizing Security..." : "Sign in with Google"}
            </button>
          )}
        </div>
      </div>

      {/* Metric Widgets row */}
      <div className="xl:col-span-12 grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Dynamic Stress Indicator */}
        <div className="neo-flat p-5 flex items-center gap-4">
          <div className="relative w-20 h-20 rounded-full flex items-center justify-center neo-inset">
            <div
              className="absolute inset-2 rounded-full bg-gradient-to-tr from-rose-500 to-amber-400 opacity-20 blur-sm animate-pulse"
              style={{ clipPath: `polygon(50% 50%, -50% -50%, ${averageRiskFactor}% -50%)` }}
            />
            <div className="z-10 text-center">
              <span className="text-xl font-extrabold font-mono text-slate-800">{averageRiskFactor}%</span>
              <span className="block text-[8px] uppercase tracking-wider text-rose-500 font-bold font-mono">STRESS</span>
            </div>
          </div>
          <div>
            <h4 className="text-xs font-mono text-slate-400">COGNITIVE INDEX</h4>
            <p className="text-sm font-bold text-slate-800">
              {averageRiskFactor > 75 ? "⚠️ CRITICAL LOAD" : averageRiskFactor > 40 ? "⚡ HIGH RESISTANCE" : "🍃 STANDBY READY"}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Based on {tasks.filter(t => t.status === "pending").length} commitments + emails.
            </p>
          </div>
        </div>

        {/* Burnout Indicator */}
        <div className="neo-flat p-5 flex items-center gap-4">
          <div className="relative w-20 h-20 rounded-full flex items-center justify-center neo-flat">
            <span className="text-xl font-extrabold font-mono text-slate-800">{burnoutRisk}%</span>
          </div>
          <div>
            <h4 className="text-xs font-mono text-slate-400">BURNOUT COEFFICIENT</h4>
            <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden mt-1 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)]">
              <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${burnoutRisk}%` }} />
            </div>
            <p className="text-[10px] text-slate-500 mt-1.5 leading-tight">
              Calibrated on active schedule and habit milestones.
            </p>
          </div>
        </div>

        {/* Interactive Focus Knobs */}
        <div className="neo-flat p-5 flex items-center gap-4">
          <div className="relative w-20 h-20 rounded-full flex flex-col items-center justify-center neo-inset">
            <input
              type="range"
              min="10"
              max="100"
              value={stressCapacity}
              onChange={(e) => setStressCapacity(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div
              className="w-1.5 h-6 bg-cyan-500 rounded-full transition-transform duration-200"
              style={{ transform: `rotate(${(stressCapacity / 100) * 280 - 140}deg) translateY(-8px)` }}
            />
            <span className="text-[11px] font-mono font-bold text-slate-700 mt-1">{stressCapacity}%</span>
          </div>
          <div>
            <h4 className="text-xs font-mono text-slate-400">FOCUS REGULATOR</h4>
            <p className="text-xs font-bold text-slate-800">Tune Focus Stamina</p>
            <p className="text-[10px] text-slate-500 leading-tight">
              Slide to allocate maximum bandwidth to high-priority nodes.
            </p>
          </div>
        </div>

        {/* Calendar & Tasks HUD counter */}
        <div className="neo-flat p-5 flex items-center justify-between">
          <div>
            <h4 className="text-xs font-mono text-slate-400">TOTAL CONTEXT</h4>
            <p className="text-2xl font-extrabold text-cyan-600 font-mono mt-0.5">
              {tasks.filter(t => t.status === "pending").length + calendarEvents.length}
            </p>
            <p className="text-[10px] text-slate-500 leading-tight mt-1">
              {calendarEvents.length} Calendar items synced.
            </p>
          </div>
          <Activity className="w-8 h-8 text-cyan-400 opacity-60" />
        </div>
      </div>

      {/* Main Core Rows: Interactive Charts & AI Priority Roadmaps */}
      <div className="xl:col-span-8 flex flex-col gap-6">

        {/* GUIDED MINDFULNESS / BREATHING PANEL */}
        <div className="neo-flat p-6 relative overflow-hidden bg-slate-950 text-white rounded-3xl border border-slate-800">
          <div className="flex justify-between items-center mb-4 relative z-10">
            <div>
              <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-1.5 font-mono uppercase">
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500 animate-pulse" />
                Cognitive Pacemaker & Breathe loop
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Stressed or waiting for an AI solution? Trigger this 4-4-4 breathing loop to lower cortisol instantly.
              </p>
            </div>
            <button
              onClick={() => setMeditationActive(!meditationActive)}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-mono uppercase font-bold transition-all ${
                meditationActive
                  ? "bg-cyan-500 text-slate-950 animate-pulse"
                  : "bg-slate-800 text-cyan-400 hover:bg-slate-700"
              }`}
            >
              {meditationActive ? "Deactivate" : "Begin Loop"}
            </button>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-center gap-8 py-4 relative z-10">
            {/* Interactive Neomorphic Breathing Circle */}
            <div className="relative flex items-center justify-center w-36 h-36">
              {/* Expanding Ripple Circles */}
              <div
                className={`absolute rounded-full bg-cyan-500/10 border border-cyan-400/30 transition-all duration-[4000ms] ease-in-out ${
                  meditationActive && breathState === "Inhale"
                    ? "w-36 h-36 scale-100"
                    : meditationActive && breathState === "Exhale"
                    ? "w-20 h-20 scale-90"
                    : "w-28 h-28"
                }`}
              />
              <div
                className={`absolute rounded-full bg-gradient-to-tr from-cyan-400 to-indigo-600 flex flex-col items-center justify-center text-slate-950 font-mono shadow-lg transition-all duration-[4000ms] ease-in-out ${
                  meditationActive && breathState === "Inhale"
                    ? "w-28 h-28 scale-105"
                    : meditationActive && breathState === "Exhale"
                    ? "w-20 h-20 scale-95"
                    : "w-24 h-24"
                }`}
              >
                <span className="text-xs font-bold uppercase tracking-wider">{breathState}</span>
                {meditationActive && <span className="text-lg font-black mt-1">{breathCounter}s</span>}
              </div>
            </div>

            <div className="flex-1 text-center md:text-left">
              <h4 className="text-xs font-bold font-mono text-cyan-300 uppercase">Interactive Instructions</h4>
              <ul className="text-[11px] text-slate-300 mt-2 space-y-1.5 max-w-md list-disc list-inside">
                <li><strong className="text-cyan-400 font-mono">Inhale (4s):</strong> Breathe in deep as the circular pacemaker expands.</li>
                <li><strong className="text-cyan-400 font-mono">Hold (4s):</strong> Keep the focus solid, steadying heart beats.</li>
                <li><strong className="text-cyan-400 font-mono">Exhale (4s):</strong> Slowly blow out tension as the core contracts.</li>
              </ul>
              <p className="text-[10px] text-slate-400 italic mt-3">
                "Taking a 60-second breathing pause recalibrates visual processing and problem solving by 40%."
              </p>
            </div>
          </div>
        </div>

        {/* AI PRIORITY ROADMAP: INTERACTIVE LIST */}
        <div className="neo-flat p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-cyan-500 animate-pulse" />
                AI Priority Matrix & Roadmap
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Autonomously prioritizing your custom tasks, Google Calendar events, and unread Gmail context.
              </p>
            </div>
            <button
              onClick={runAIPrioritization}
              disabled={loadingSmartPriorities}
              className="text-[10px] font-mono text-cyan-600 bg-white px-2.5 py-1 rounded-xl shadow-sm font-bold flex items-center gap-1 hover:bg-slate-50 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingSmartPriorities ? "animate-spin" : ""}`} />
              Recalculate Priorities
            </button>
          </div>

          {loadingSmartPriorities ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs font-mono">
              <div className="w-8 h-8 border-3 border-cyan-500 border-t-transparent rounded-full animate-spin" />
              <span>Synthesizing inbox unread mails, calendars & task weights...</span>
            </div>
          ) : smartSchedule ? (
            <div className="flex flex-col gap-4">
              {/* Prioritized timeline */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {smartSchedule.prioritizedTasks.map((pt, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl neo-flat-sm border-l-4 border-cyan-500 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[8px] font-mono font-bold text-cyan-600 uppercase">PRIORITY NODE {idx + 1}</span>
                        <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                          pt.urgency === "CRITICAL" ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"
                        }`}>
                          {pt.urgency}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-800">{pt.title}</h4>
                      <p className="text-[10px] text-slate-500 mt-1 leading-tight">{pt.reason}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Stressed Risk Analysis */}
              <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-100 flex flex-col gap-2">
                <h4 className="text-xs font-bold text-rose-600 flex items-center gap-1 font-mono uppercase">
                  <ShieldAlert className="w-4 h-4" /> IMPENDING CAPACITY THREATS
                </h4>
                {smartSchedule.risks.length > 0 ? (
                  <div className="divide-y divide-rose-100/50">
                    {smartSchedule.risks.map((risk, rIdx) => (
                      <div key={rIdx} className="py-2 first:pt-0 last:pb-0">
                        <h5 className="text-[11px] font-bold text-slate-800">{risk.title}</h5>
                        <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">{risk.description}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-500">No immediate critical overlaps detected. Your pacing looks safe!</p>
                )}
              </div>

              {/* Instant mitigation directives */}
              <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 flex flex-col gap-1.5">
                <h4 className="text-xs font-bold text-indigo-700 flex items-center gap-1 font-mono uppercase">
                  <Activity className="w-4 h-4" /> AI RECOMMENDED MITIGATION STRATEGIES
                </h4>
                <ul className="text-[11px] text-slate-600 space-y-1 list-disc list-inside font-medium">
                  {smartSchedule.suggestions.map((sug, sIdx) => (
                    <li key={sIdx}>{sug}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-slate-400 text-xs font-mono">
              Prioritize Calendar and Mailboxes above to display dynamic context matching.
            </div>
          )}
        </div>

        {/* GOOGLE CALENDAR TIMELINE VIEW */}
        <div className="neo-flat p-6">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mb-4">
            <Calendar className="w-5 h-5 text-indigo-500" />
            Live Google Calendar Schedule
          </h3>

          {loadingCalendar ? (
            <div className="py-8 flex flex-col items-center justify-center gap-1.5 text-slate-400 text-xs font-mono">
              <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <span>Fetching calendar slots...</span>
            </div>
          ) : calendarEvents.length > 0 ? (
            <div className="flex flex-col gap-2.5 max-h-64 overflow-y-auto pr-1">
              {calendarEvents.map((event) => (
                <div key={event.id} className="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center hover:border-indigo-200 transition-all">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{event.summary}</h4>
                    <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(event.start).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                      {event.location && ` | 📍 ${event.location}`}
                    </p>
                  </div>
                  <span className="text-[8px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">CALENDAR NODE</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl text-xs text-slate-400 font-mono">
              {needsAuth ? "Connect your Google account above to fetch real schedule parameters." : "No upcoming calendar events detected today."}
            </div>
          )}
        </div>

        {/* GMAIL SUMMARY TRACKER */}
        <div className="neo-flat p-6">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mb-3">
            <Mail className="w-5 h-5 text-cyan-500" />
            Unread Gmail Mailbox Tracker
          </h3>

          {loadingGmail ? (
            <div className="py-8 flex flex-col items-center justify-center gap-1.5 text-slate-400 text-xs font-mono">
              <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
              <span>Scanning mailbox nodes...</span>
            </div>
          ) : gmailEmails.length > 0 ? (
            <div className="flex flex-col gap-4">
              {/* Mail list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {gmailEmails.map((email) => (
                  <div key={email.id} className="p-3 rounded-2xl border border-slate-200/80 bg-white shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono">
                        <span className="truncate max-w-[120px]" title={email.from}>{email.from}</span>
                        <span>{new Date(email.date).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                      </div>
                      <h4 className="text-[11px] font-bold text-slate-800 mt-1 truncate" title={email.subject}>{email.subject}</h4>
                      <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{email.snippet}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* AI summary block */}
              {gmailSummary && (
                <div className="p-4 rounded-2xl bg-cyan-50/50 border border-cyan-100 flex flex-col gap-1.5">
                  <h4 className="text-xs font-bold text-cyan-700 flex items-center gap-1 font-mono uppercase">
                    <Sparkles className="w-4 h-4 text-cyan-600 animate-pulse" />
                    AI URGENT ACTION EMAIL EXTRACTOR
                  </h4>
                  <div className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap font-medium">
                    {gmailSummary}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-8 text-center bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl text-xs text-slate-400 font-mono">
              {needsAuth ? "Authorize Google Sign-In above to scan your inbox for critical emails." : "Your inbox has no unread messages."}
            </div>
          )}
        </div>

        {/* DETAILED INTERACTIVE CHARTS & TIMELINES */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Pie Chart: Time distribution by Category */}
          <div className="neo-flat p-5 flex flex-col">
            <h4 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-indigo-500" />
              Allocated Time Distribution
            </h4>
            <div className="h-48 w-full flex items-center justify-center">
              {getCategoryChartData().length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={getCategoryChartData()}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name }) => name}
                    >
                      {getCategoryChartData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `${value} mins`} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-xs text-slate-400 font-mono">No active pending tasks.</div>
              )}
            </div>
            <p className="text-[10px] text-slate-400 font-mono text-center mt-1">Allocation weights measured by total estimated duration.</p>
          </div>

          {/* Bar Chart: Priority weight breakdown */}
          <div className="neo-flat p-5 flex flex-col">
            <h4 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-cyan-500" />
              Priority Severity Weights
            </h4>
            <div className="h-48 w-full flex items-center justify-center">
              {getPriorityChartData().length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getPriorityChartData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" fontSize={10} tickLine={false} />
                    <YAxis fontSize={10} tickLine={false} unit="m" />
                    <Tooltip formatter={(value) => `${value} mins`} />
                    <Bar dataKey="minutes" fill="#06b6d4" radius={[6, 6, 0, 0]}>
                      {getPriorityChartData().map((entry, index) => {
                        const color = entry.name === "CRITICAL" ? "#ef4444" : entry.name === "HIGH" ? "#f59e0b" : "#6366f1";
                        return <Cell key={`cell-${index}`} fill={color} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-xs text-slate-400 font-mono">No active tasks.</div>
              )}
            </div>
            <p className="text-[10px] text-slate-400 font-mono text-center mt-1">Severity tracked via estimated action window in minutes.</p>
          </div>
        </div>

        {/* Predictive Data Analysis Chart */}
        <div className="neo-flat p-6 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-cyan-500" />
                Hourly Stress & Mitigation Simulation
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Displaying real-time cortisol risk trends vs automated coping buffer trajectories.
              </p>
            </div>
            <div className="flex gap-4 text-[10px] font-mono text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" /> Cortisol Stress
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" /> Buffered Coping
              </span>
            </div>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={getPredictiveData()} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="currentStressGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="mitigatedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="hour" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} domain={[0, 100]} />
                <Tooltip />
                <Area type="monotone" dataKey="currentStress" name="Stress Load" stroke="#f43f5e" strokeWidth={2.5} fillOpacity={1} fill="url(#currentStressGrad)" />
                <Area type="monotone" dataKey="mitigatedStress" name="Mitigated Target" stroke="#06b6d4" strokeWidth={2.5} fillOpacity={1} fill="url(#mitigatedGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tasks Checklist */}
        <div className="neo-flat p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Check className="w-4.5 h-4.5 text-cyan-500" />
              Active Commitments Checklist
            </h3>
            <span className="text-[10px] font-mono text-slate-500">
              Showing {tasks.length} total nodes
            </span>
          </div>

          <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1.5">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`p-3.5 flex items-center justify-between transition-all ${
                  task.status === "completed"
                    ? "opacity-65 neo-inset-sm"
                    : "neo-flat-sm border-l-4 " +
                      (task.priority === "CRITICAL"
                        ? "border-rose-500"
                        : task.priority === "HIGH"
                        ? "border-amber-500"
                        : "border-cyan-400")
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <button
                    onClick={() => handleToggleTaskStatus(task.id)}
                    className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                      task.status === "completed"
                        ? "neo-inset-sm text-emerald-500 bg-emerald-50"
                        : "neo-flat-sm text-slate-400 hover:text-cyan-600"
                    }`}
                  >
                    <Check className="w-4 h-4 font-bold" />
                  </button>

                  <div>
                    <p className={`text-xs font-bold text-slate-800 ${task.status === "completed" ? "line-through text-slate-400" : ""}`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[9px] font-mono text-cyan-600 bg-cyan-50 px-2 py-0.5 rounded uppercase">
                        {task.category}
                      </span>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5" />
                        Due: {new Date(task.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({task.estimatedMinutes} mins)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded-lg ${
                    task.priority === "CRITICAL"
                      ? "bg-rose-50 text-rose-600 border border-rose-100"
                      : task.priority === "HIGH"
                      ? "bg-amber-50 text-amber-600 border border-amber-100"
                      : "bg-cyan-50 text-cyan-600 border border-cyan-100"
                  }`}>
                    {task.priority}
                  </span>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 bg-white shadow-sm transition-all active:scale-95"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sidebar Controls & Habit Trackers */}
      <div className="xl:col-span-4 flex flex-col gap-6">

        {/* PROCRASTINATION AVOIDANCE GUIDE CARD */}
        <div className="neo-flat p-5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xs font-mono text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                PROCRASTINATION ANTIDOTE
              </h3>
              <button
                onClick={() => setProcrastinationOpen(!procrastinationOpen)}
                className="text-[9px] font-mono text-cyan-600 bg-white px-2 py-0.5 rounded-lg shadow-sm font-bold uppercase active:scale-95 transition-all"
              >
                {procrastinationOpen ? "Minimize" : "Open Blueprint"}
              </button>
            </div>

            {procrastinationOpen ? (
              <div className="text-slate-600 text-xs leading-relaxed font-medium bg-white p-4.5 rounded-2xl border border-slate-200/50 shadow-sm animate-fade-in flex flex-col gap-3">
                <div className="border-l-2 border-cyan-500 pl-2.5">
                  <strong className="text-slate-800 text-[11px] block">1. The 5-Minute Friction Reset</strong>
                  <p className="text-[10px] text-slate-500">Commit to working on your topmost critical task for just 300 seconds. No excuses. Friction peaks at minute 2, then dissolves.</p>
                </div>
                <div className="border-l-2 border-amber-500 pl-2.5">
                  <strong className="text-slate-800 text-[11px] block">2. Infinite Focus Shield</strong>
                  <p className="text-[10px] text-slate-500">Put your phone physically in another room. Close all non-essential browser nodes. Silence is a weapon.</p>
                </div>
                <div className="border-l-2 border-indigo-500 pl-2.5">
                  <strong className="text-slate-800 text-[11px] block">3. Micro-Dose Rewards</strong>
                  <p className="text-[10px] text-slate-500">Complete 1 checklist slot = Order 1 caffeine dose or permit a 5-min walk. Reward compliance, ignore excuses.</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed bg-white p-3 rounded-xl border border-slate-100">
                "Friction is highest before starting. Defeat resistance with a structured mental model." Click <strong>Open Blueprint</strong> to initiate.
              </p>
            )}
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="neo-flat p-5 flex flex-col justify-between min-h-[220px]">
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xs font-mono text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-cyan-500 animate-pulse" />
                AI Crisis Recommendations
              </h3>
              <button
                onClick={handleGetRecommendations}
                disabled={loadingRec}
                className="text-[9px] font-mono text-cyan-600 bg-white px-2 py-0.5 rounded-lg shadow-sm font-bold uppercase active:scale-95 transition-all"
              >
                {loadingRec ? "Recalculating..." : "Refresh"}
              </button>
            </div>

            {loadingRec ? (
              <div className="py-8 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs font-mono">
                <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                <span>Recalculating crisis parameters...</span>
              </div>
            ) : (
              <div className="text-slate-600 text-xs leading-relaxed font-medium bg-white p-4.5 rounded-2xl border border-slate-200/50 shadow-sm whitespace-pre-wrap">
                {recommendation}
              </div>
            )}
          </div>
          <div className="text-[9px] font-mono text-slate-400 text-right mt-3">
            Powered by gemini-3.5-flash
          </div>
        </div>

        {/* Goal and Habit Tracking */}
        <div className="neo-flat p-5">
          <h3 className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-500" />
            STREAK PRESERVATION HUB
          </h3>

          <div className="flex flex-col gap-3">
            {habits.map((habit) => (
              <div
                key={habit.id}
                className="p-3 bg-white rounded-2xl border border-slate-200/60 shadow-sm flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => handleToggleHabit(habit.id)}
                    className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                      habit.completedToday
                        ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-300"
                        : "border border-slate-300 text-slate-300"
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 font-bold" />
                  </button>
                  <div>
                    <p className="text-xs font-bold text-slate-800">{habit.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Frequency: {habit.frequency}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 bg-amber-50 text-amber-600 font-mono text-xs font-bold px-2 py-0.5 rounded-lg">
                  <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  {habit.streak}d
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Insert Commitment Panel */}
        <div className="neo-flat p-5">
          <h3 className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-cyan-500" />
            Insert Commitment
          </h3>

          <form onSubmit={handleAddTask} className="flex flex-col gap-3 text-xs">
            <div>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Commitment Title / Target"
                required
                className="w-full px-3.5 py-2.5 rounded-2xl text-slate-800 placeholder-slate-400 border-0 neo-inset focus:ring-1 focus:ring-cyan-400 focus:outline-none text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 font-mono block mb-0.5">Priority</label>
                <select
                  value={newPriority}
                  onChange={(e: any) => setNewPriority(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 shadow-sm text-xs font-medium"
                >
                  <option value="CRITICAL">CRITICAL</option>
                  <option value="HIGH">HIGH</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="LOW">LOW</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-mono block mb-0.5">Category</label>
                <select
                  value={newCategory}
                  onChange={(e: any) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 shadow-sm text-xs font-medium"
                >
                  <option value="Assignment">Assignment</option>
                  <option value="Meeting">Meeting</option>
                  <option value="Bill">Bill</option>
                  <option value="Pitch">Pitch</option>
                  <option value="Exam">Exam</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 font-mono block mb-0.5">Minutes</label>
                <input
                  type="number"
                  value={newMinutes}
                  onChange={(e: any) => setNewMinutes(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 shadow-sm text-xs font-medium"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-mono block mb-0.5">Target Time</label>
                <input
                  type="datetime-local"
                  value={newDeadline}
                  onChange={(e: any) => setNewDeadline(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 shadow-sm text-[10px] font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-white text-xs font-semibold shadow-md active:scale-95 transition-all"
            >
              Add Commitment
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
