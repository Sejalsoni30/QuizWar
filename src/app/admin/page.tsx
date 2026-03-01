"use client";

import { useEffect, useState } from "react";
import {
    Users, Database, MousePointerClick, TrendingUp, AlertTriangle, BarChart3, Loader2
} from "lucide-react";
import Link from "next/link";
import { ref, get } from "firebase/database";
import { rtdb } from "@/lib/firebase/config";

const RECENT_ACTIVITY = [
    { user: "Rahul S.", action: "Completed JEE Mock Test", time: "2 mins ago", score: "245/300" },
    { user: "Priya M.", action: "Joined Live Battle Lobby", time: "5 mins ago", score: "-" },
    { user: "Demo Student", action: "Failed Pressure Mode", time: "12 mins ago", score: "42%" },
    { user: "Alex K.", action: "Created Custom Quiz", time: "1 hour ago", score: "-" },
];

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalQuizzes: 0,
        attemptsToday: 3402,
        activeNow: 1442
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOverviewStats = async () => {
            try {
                const [usersSnap, quizzesSnap] = await Promise.all([
                    get(ref(rtdb, "users")),
                    get(ref(rtdb, "quizzes"))
                ]);

                const totalUsers = usersSnap.exists() ? Object.keys(usersSnap.val()).length : 0;
                const totalQuizzes = quizzesSnap.exists() ? Object.keys(quizzesSnap.val()).length : 0;

                setStats(prev => ({ ...prev, totalUsers, totalQuizzes }));
            } catch (error) {
                console.error("Error fetching admin stats:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchOverviewStats();
    }, []);

    const statCards = [
        { label: "Total Users", value: loading ? <Loader2 className="w-5 h-5 animate-spin" /> : stats.totalUsers.toLocaleString(), change: "Live", icon: <Users className="w-6 h-6 text-blue-500" /> },
        { label: "Total Quizzes", value: loading ? <Loader2 className="w-5 h-5 animate-spin" /> : stats.totalQuizzes.toLocaleString(), change: "Live", icon: <Database className="w-6 h-6 text-green-500" /> },
        { label: "Attempts Today", value: stats.attemptsToday.toLocaleString(), change: "+24%", icon: <MousePointerClick className="w-6 h-6 text-purple-500" /> },
        { label: "Active Now", value: stats.activeNow.toLocaleString(), change: "Steady", icon: <TrendingUp className="w-6 h-6 text-orange-500" /> },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-500">

            {/* Header */}
            <div>
                <h1 className="text-4xl font-black mb-2">Platform Overview</h1>
                <p className="text-muted-foreground text-lg">Monitor live activity, user growth, and quiz performance.</p>
            </div>

            {/* Top Value Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, i) => (
                    <div key={i} className="p-6 bg-secondary/20 border border-white/5 rounded-2xl flex flex-col gap-4 relative overflow-hidden group">
                        <div className="flex justify-between items-start">
                            <div className="p-3 bg-black/50 rounded-xl">{stat.icon}</div>
                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.change.startsWith('+') || stat.change === 'Live' ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-muted-foreground'}`}>
                                {stat.change}
                            </span>
                        </div>
                        <div>
                            <div className="text-4xl font-black mb-1 flex items-center">{stat.value}</div>
                            <div className="text-muted-foreground font-medium">{stat.label}</div>
                        </div>
                        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-colors pointer-events-none" />
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Chart Area */}
                <div className="lg:col-span-2 bg-secondary/20 border border-white/5 rounded-3xl p-6 flex flex-col min-h-[400px]">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold">Traffic &amp; Growth</h2>
                        <select className="bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-sm font-medium outline-none text-muted-foreground">
                            <option>Last 7 Days</option>
                            <option>Last 30 Days</option>
                            <option>This Year</option>
                        </select>
                    </div>
                    <div className="flex-1 border border-dashed border-white/10 rounded-xl flex items-center justify-center flex-col gap-4 bg-black/20">
                        <BarChart3 className="w-16 h-16 text-muted-foreground/30" />
                        <p className="text-muted-foreground font-medium text-center max-w-sm">
                            Real-time platform analytics rendering user growth vs quiz attempts will mount here.
                        </p>
                    </div>
                </div>

                {/* Quick Actions & Alerts */}
                <div className="space-y-6">
                    <div className="bg-destructive/10 border border-destructive/30 rounded-3xl p-6">
                        <h3 className="text-destructive font-bold flex items-center gap-2 mb-4">
                            <AlertTriangle className="w-5 h-5" /> System Alerts
                        </h3>
                        <ul className="space-y-3 text-sm">
                            <li className="flex justify-between text-red-200"><span>High server load detected</span> <span className="text-xs opacity-75">10m ago</span></li>
                            <li className="flex justify-between text-yellow-200"><span>5 suspicious exam logs</span> <span className="text-xs opacity-75">1h ago</span></li>
                        </ul>
                    </div>

                    <div className="bg-secondary/20 border border-white/5 rounded-3xl p-6 flex-1">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold">Live Feed</h3>
                            <Link href="/admin/users" className="text-xs text-primary font-bold hover:underline">View All</Link>
                        </div>
                        <div className="space-y-4">
                            {RECENT_ACTIVITY.map((act, i) => (
                                <div key={i} className="flex gap-4 items-start border-b border-white/5 pb-4 last:border-0 last:pb-0">
                                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold shrink-0 text-primary">
                                        {act.user.charAt(0)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-bold truncate">{act.user}</div>
                                        <div className="text-xs text-muted-foreground truncate">{act.action}</div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <div className="text-xs font-mono font-bold text-green-400">{act.score}</div>
                                        <div className="text-[10px] text-muted-foreground">{act.time}</div>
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
