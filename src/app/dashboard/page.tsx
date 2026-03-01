"use client";

import { useAuth } from "@/lib/contexts/AuthContext";
import { motion } from "framer-motion";
import {
    BrainCircuit, Clock, Trophy, Target, Play, LayoutGrid,
    Swords, Flame, Award, TrendingUp, AlertTriangle, UserCheck, Zap, ChevronRight
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
    Radar, RadarChart, PolarGrid, PolarAngleAxis
} from 'recharts';
import { rtdb } from "@/lib/firebase/config";
import { ref, get } from "firebase/database";

// --- Mock Data Set for Ultimate Dashboard ---
const performanceData = [
    { name: 'Mon', score: 65 }, { name: 'Tue', score: 72 }, { name: 'Wed', score: 68 },
    { name: 'Thu', score: 85 }, { name: 'Fri', score: 82 }, { name: 'Sat', score: 94 }, { name: 'Sun', score: 91 },
];

const topicRadarData = [
    { subject: 'React Hooks', A: 90, fullMark: 100 },
    { subject: 'Next.js Routing', A: 50, fullMark: 100 },
    { subject: 'Tailwind CSS', A: 95, fullMark: 100 },
    { subject: 'State Management', A: 85, fullMark: 100 },
    { subject: 'API Integration', A: 65, fullMark: 100 },
];

const recentActivity = [
    { id: 1, title: 'React Fundamentals', score: 90, time: '12m', improvement: '+5%' },
    { id: 2, title: 'Next.js App Router', score: 65, time: '18m', improvement: '-2%' },
    { id: 3, title: 'JavaScript Closures', score: 100, time: '8m', improvement: '+12%' },
];

const leaderboardPreview = [
    { rank: 1, name: 'AlexTheGreat', xp: 24500, isMe: false },
    { rank: 2, name: 'CodeNinja', xp: 21200, isMe: false },
    { rank: 142, name: 'Demo Student', xp: 12500, isMe: true }, // The user
];

export default function DashboardPage() {
    const { user, profile, loading } = useAuth();
    const [mounted, setMounted] = useState(false);
    const [lastQuiz, setLastQuiz] = useState<{ id: string; title: string } | null>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Fetch the most recent quiz from RTDB
    useEffect(() => {
        const fetchLastQuiz = async () => {
            try {
                const snap = await get(ref(rtdb, 'quizzes'));
                if (snap.exists()) {
                    const quizzes = snap.val();
                    const entries = Object.entries(quizzes) as [string, { title: string }][];
                    if (entries.length > 0) {
                        const [id, quiz] = entries[entries.length - 1];
                        setLastQuiz({ id, title: quiz.title });
                    }
                }
            } catch {
                // fallback — quiz not found
            }
        };
        fetchLastQuiz();
    }, []);

    if (loading || !mounted) {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
                <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center text-center p-4">
                <BrainCircuit className="w-16 h-16 text-muted-foreground mb-4" />
                <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
                <p className="text-muted-foreground mb-6">Please sign in to view your dashboard.</p>
                <Link href="/auth" className="px-6 py-3 bg-primary text-white rounded-full font-medium hover:bg-primary/90 transition-colors">
                    Sign In
                </Link>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-7xl">
            {/* 1. TOP SECTION: Gamified Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
            >
                {/* Profile Banner */}
                <div className="md:col-span-3 p-6 rounded-3xl bg-gradient-to-br from-primary/20 to-purple-900/40 border border-primary/30 relative overflow-hidden flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-black mb-1 flex items-center gap-3">
                            {profile?.displayName}
                            <span className="text-xs font-bold bg-white/10 px-3 py-1 rounded-full border border-white/10 uppercase tracking-widest text-primary-foreground">
                                Level {profile?.level}
                            </span>
                        </h1>
                        <p className="text-muted-foreground font-medium mb-4">Rank: Legend IV • Global Top 15%</p>

                        {/* XP Progress Bar */}
                        <div className="w-full max-w-md">
                            <div className="flex justify-between text-xs font-bold mb-1">
                                <span className="text-primary">{profile?.xp} XP</span>
                                <span className="text-muted-foreground">15000 XP (Next Level)</span>
                            </div>
                            <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: "83%" }}
                                    className="h-full bg-gradient-to-r from-primary to-purple-400"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="hidden md:flex flex-col items-center justify-center p-4 bg-black/20 rounded-2xl border border-white/5 backdrop-blur-sm">
                        <Trophy className="w-10 h-10 text-yellow-500 mb-2" />
                        <span className="text-sm font-bold text-muted-foreground uppercase">Badges</span>
                        <span className="text-2xl font-black">12</span>
                    </div>
                </div>

                {/* Daily Streak Widget */}
                <div className="p-6 rounded-3xl border border-orange-500/30 bg-gradient-to-br from-orange-500/20 to-black flex flex-col items-center justify-center text-center relative overflow-hidden group">
                    <Flame className="absolute block -right-4 -top-4 w-32 h-32 text-orange-500 opacity-10 group-hover:scale-110 transition-transform duration-500" />
                    <Flame className="w-10 h-10 text-orange-500 mb-2 drop-shadow-[0_0_15px_rgba(249,115,22,0.8)] animate-pulse" />
                    <div className="text-4xl font-black text-white">{profile?.streak}</div>
                    <div className="text-sm font-bold uppercase tracking-widest text-orange-400 mb-2">Day Streak</div>
                    <p className="text-xs text-orange-200/50 font-medium">Play tomorrow for a 1.5x XP multiplier!</p>
                </div>
            </motion.div>

            {/* MAIN GRID LAYOUT */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* LEFT COLUMN: Quick Actions (3 cols) */}
                <div className="lg:col-span-3 space-y-3">
                    <h2 className="text-xl font-bold flex items-center gap-2 mb-4 tracking-tight"><Zap className="w-5 h-5 text-primary" /> Quick Actions</h2>

                    {/* 1. Continue Last Quiz — dynamic from RTDB */}
                    <ActionCard
                        href={lastQuiz ? `/quiz/${lastQuiz.id}` : "/quiz/1"}
                        icon={<Play className="w-5 h-5" />}
                        title="Continue Last Quiz"
                        subtitle={lastQuiz?.title ?? "React Fundamentals"}
                        color="bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(124,58,237,0.3)] border-transparent"
                    />

                    {/* 2. Join Live Battle */}
                    <ActionCard
                        href="/battle"
                        icon={<Swords className="w-5 h-5" />}
                        title="Join Live Battle"
                        subtitle="Play against friends"
                        color="bg-destructive hover:bg-destructive/90 text-white shadow-[0_0_20px_rgba(220,38,38,0.2)] border-transparent"
                    />

                    {/* 3. Topic Practice */}
                    <ActionCard
                        href="/quiz/1"
                        icon={<LayoutGrid className="w-5 h-5" />}
                        title="Topic Practice"
                        subtitle="Target your weak areas"
                        color="bg-secondary hover:bg-secondary/80 text-white border-white/5"
                    />

                    {/* 4. Daily Challenge */}
                    <ActionCard
                        href="/quiz/daily"
                        icon={<Target className="w-5 h-5" />}
                        title="Daily Challenge"
                        subtitle="+500 Bonus XP today"
                        color="bg-secondary hover:bg-secondary/80 text-white border-yellow-500/30"
                        badge="🔥 Live"
                    />

                    {/* Admin Panel shortcut */}
                    <Link href="/admin">
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full mt-2 p-4 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(37,99,235,0.4)] cursor-pointer"
                        >
                            <LayoutGrid className="w-5 h-5" /> Admin Portal
                        </motion.div>
                    </Link>
                </div>

                {/* CENTER COLUMN: Performance & Analytics (6 cols) */}
                <div className="lg:col-span-6 space-y-6">
                    {/* Performance Graph */}
                    <div className="p-8 rounded-[2rem] bg-secondary/20 border border-white/5 backdrop-blur-xl shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xl font-bold flex items-center gap-2"><TrendingUp className="w-6 h-6 text-primary" /> Score Over Time</h3>
                            <span className="text-xs font-bold bg-green-500/20 text-green-400 px-4 py-1.5 rounded-full uppercase tracking-widest border border-green-500/20 shadow-[0_0_10px_rgba(74,222,128,0.2)]">Up 14% this week</span>
                        </div>
                        <div className="h-[250px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={performanceData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                    <XAxis dataKey="name" stroke="#ffffff50" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                    <YAxis stroke="#ffffff50" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                    <RechartsTooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#ffffff20', borderRadius: '12px' }} />
                                    <Area type="monotone" dataKey="score" stroke="#7c3aed" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* AI Weak Areas & Topic Radar */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Topic Radar */}
                        <div className="p-8 rounded-[2rem] bg-secondary/20 border border-white/5 backdrop-blur-xl shadow-2xl flex flex-col items-center relative overflow-hidden">
                            <h3 className="text-xs font-black uppercase tracking-widest text-primary w-full text-center mb-4">Subject Mastery</h3>
                            <div className="h-[220px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={topicRadarData}>
                                        <PolarGrid stroke="#ffffff15" />
                                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#ffffff60', fontSize: 11, fontWeight: 'bold' }} />
                                        <Radar name="Student" dataKey="A" stroke="#7c3aed" strokeWidth={2} fill="#7c3aed" fillOpacity={0.4} />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* AI Insights (Crucial Feature) */}
                        <div className="p-8 rounded-[2rem] bg-gradient-to-br from-red-950/40 to-black border border-red-500/20 shadow-[0_0_30px_rgba(220,38,38,0.1)] relative overflow-hidden flex flex-col justify-center group">
                            <AlertTriangle className="absolute -right-6 -bottom-6 w-40 h-40 text-red-500 opacity-5 group-hover:scale-110 transition-transform duration-700" />
                            <h3 className="text-xl font-black text-red-500 flex items-center gap-3 mb-6 tracking-tight">
                                <BrainCircuit className="w-6 h-6 animate-pulse" /> AI Coach Warning
                            </h3>
                            <div className="space-y-4">
                                <p className="text-sm font-medium leading-relaxed text-red-100/80">
                                    👉 You are historically weak in <span className="font-bold text-white bg-red-500/20 border border-red-500/30 px-2 py-0.5 rounded shadow-[0_0_10px_rgba(239,68,68,0.2)]">Next.js Routing</span>.
                                </p>
                                <p className="text-sm font-medium leading-relaxed text-red-100/80">
                                    👉 Accuracy dropped by 20% on <span className="font-bold text-white bg-red-500/20 border border-red-500/30 px-2 py-0.5 rounded shadow-[0_0_10px_rgba(239,68,68,0.2)]">API Integration</span> this week.
                                </p>
                            </div>
                            <button className="mt-8 w-full py-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white font-black text-sm uppercase tracking-wider rounded-xl transition-all border border-red-500/30 hover:border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                                Generate Custom Practice
                            </button>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Social & Discovery (3 cols) */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Rank Predictor Widget (Final Boss Feature) */}
                    <div className="p-8 rounded-[2rem] bg-gradient-to-br from-blue-900/40 to-black border border-blue-500/20 text-center shadow-[0_0_30px_rgba(59,130,246,0.15)] relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[50px] rounded-full group-hover:bg-blue-500/20 transition-colors" />
                        <h3 className="font-black mb-3 flex flex-col items-center gap-2 text-blue-100">
                            <UserCheck className="w-8 h-8 text-blue-400 drop-shadow-[0_0_10px_rgba(96,165,250,0.8)]" />
                            RANK PREDICTOR
                        </h3>
                        <p className="text-xs text-blue-200/50 mb-6 font-medium uppercase tracking-widest">Based on recent mocks</p>
                        <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-300 to-blue-600 mb-2 filter drop-shadow-md">Top 15%</div>
                        <p className="text-xs font-bold text-blue-400 uppercase tracking-widest">Global Leaderboards</p>
                    </div>

                    {/* Leaderboard Preview */}
                    <div className="p-8 rounded-[2rem] bg-secondary/20 border border-white/5 backdrop-blur-xl shadow-2xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-black text-lg flex items-center gap-2 tracking-tight"><Award className="w-5 h-5 text-yellow-500 drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]" /> Leaderboard</h3>
                            <Link href="/leaderboard" className="text-xs font-bold text-primary hover:text-white transition-colors uppercase tracking-widest bg-primary/10 px-3 py-1.5 rounded-full">View All</Link>
                        </div>
                        <div className="space-y-3">
                            {leaderboardPreview.map(user => (
                                <div key={user.rank} className={`flex items-center justify-between p-3 rounded-xl transition-colors ${user.isMe ? 'bg-primary/20 border border-primary/50 shadow-[0_0_15px_rgba(124,58,237,0.2)]' : 'bg-black/40 border border-white/5 hover:bg-white/5'}`}>
                                    <div className="flex items-center gap-4">
                                        <span className={`text-sm font-black w-6 text-center ${user.rank <= 3 ? 'text-yellow-500 drop-shadow-md' : 'text-muted-foreground'}`}>#{user.rank}</span>
                                        <span className={`text-sm font-bold ${user.isMe ? 'text-white' : 'text-white/80'}`}>{user.name}</span>
                                    </div>
                                    <span className={`text-xs font-black ${user.isMe ? 'text-primary' : 'text-muted-foreground'}`}>{user.xp} XP</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="p-8 rounded-[2rem] bg-secondary/20 border border-white/5 backdrop-blur-xl shadow-2xl">
                        <h3 className="font-black text-lg mb-6 flex items-center gap-2 tracking-tight"><Clock className="w-5 h-5 text-muted-foreground" /> Recent Activity</h3>
                        <div className="space-y-5">
                            {recentActivity.map(act => (
                                <div key={act.id} className="border-b border-white/5 last:border-0 pb-4 last:pb-0 group">
                                    <div className="text-sm font-bold mb-2 line-clamp-1 group-hover:text-primary transition-colors">{act.title}</div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-medium text-muted-foreground bg-black/40 px-2 py-1 rounded">Score: {act.score}%</span>
                                        <span className={`text-xs font-black px-2 py-1 rounded bg-black/40 ${act.improvement.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                                            {act.improvement}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

// Utility Component for Quick Actions — now fully linked
function ActionCard({
    href, icon, title, subtitle, color, badge
}: {
    href: string;
    icon: React.ReactNode;
    title: string;
    subtitle: string;
    color: string;
    badge?: string;
}) {
    return (
        <Link href={href}>
            <motion.div
                whileHover={{ scale: 1.02, x: 3 }}
                whileTap={{ scale: 0.97 }}
                className={`w-full p-4 rounded-2xl border flex items-center gap-4 cursor-pointer text-left group ${color}`}
            >
                <div className="p-3 bg-black/20 rounded-xl group-hover:bg-white/10 transition-colors shrink-0">
                    {icon}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm md:text-base truncate">{title}</div>
                    <div className="text-xs opacity-70 truncate">{subtitle}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    {badge && (
                        <span className="text-xs font-bold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-2 py-0.5 rounded-full animate-pulse">
                            {badge}
                        </span>
                    )}
                    <ChevronRight className="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </div>
            </motion.div>
        </Link>
    );
}
