"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
    ShieldAlert, Clock, Brain, Target, Zap, BookOpen,
    ChevronRight, Lock, Trophy, Star, AlertTriangle, CheckCircle2, ArrowRight
} from "lucide-react";
import { useAuth } from "@/lib/contexts/AuthContext";

const EXAM_CATEGORIES = [
    {
        id: "jee",
        title: "JEE Advanced",
        subtitle: "Engineering Entrance",
        description: "Full-length mock with Physics, Chemistry & Mathematics. Choose 20–50 questions.",
        duration: "5 min/Q",
        questions: 50,
        difficulty: "Extreme",
        color: "from-blue-600 to-cyan-500",
        glow: "shadow-blue-500/20",
        icon: "⚛️",
        href: "/exam/jee-advanced-1",
    },
    {
        id: "neet",
        title: "NEET UG",
        subtitle: "Medical Entrance",
        description: "Biology, Physics & Chemistry simulation. Strict NTA pattern. Choose 20–50 questions.",
        duration: "5 min/Q",
        questions: 50,
        difficulty: "Hard",
        color: "from-green-600 to-emerald-500",
        glow: "shadow-green-500/20",
        icon: "🧬",
        href: "/exam/neet-1",
    },
    {
        id: "coding",
        title: "Coding Placement",
        subtitle: "SDE Interviews",
        description: "Data Structures, Algorithms & System Design. Choose 20–50 questions.",
        duration: "5 min/Q",
        questions: 50,
        difficulty: "Hard",
        color: "from-orange-600 to-amber-500",
        glow: "shadow-orange-500/20",
        icon: "💻",
        href: "/exam/coding-1",
    },
    {
        id: "gk",
        title: "General Knowledge",
        subtitle: "All-India Competition",
        description: "Current Affairs, History, Geography and Civics. Choose 20–50 questions.",
        duration: "5 min/Q",
        questions: 50,
        difficulty: "Medium",
        color: "from-purple-600 to-violet-500",
        glow: "shadow-purple-500/20",
        icon: "🌍",
        href: "/exam/gk-1",
    },
];

const RULES = [
    { icon: <Lock className="w-5 h-5 text-destructive" />, text: "Browser locked to Fullscreen — exiting triggers a violation." },
    { icon: <AlertTriangle className="w-5 h-5 text-yellow-500" />, text: "Tab switching is monitored. 3 strikes = automatic exam termination." },
    { icon: <ShieldAlert className="w-5 h-5 text-red-400" />, text: "Copy, paste, and right-click are completely disabled." },
    { icon: <CheckCircle2 className="w-5 h-5 text-green-400" />, text: "Negative marking applies: +4 correct, -1 incorrect (unless specified)." },
    { icon: <Clock className="w-5 h-5 text-blue-400" />, text: "Timer runs continuously — no pausing allowed once started." },
];

const STATS = [
    { label: "Mock Tests Taken", value: "1.2M+", icon: <BookOpen className="w-5 h-5 text-primary" /> },
    { label: "Avg Improvement", value: "38%", icon: <Trophy className="w-5 h-5 text-yellow-500" /> },
    { label: "Accuracy Rate", value: "94.2%", icon: <Target className="w-5 h-5 text-green-500" /> },
    { label: "Active Today", value: "3,400+", icon: <Zap className="w-5 h-5 text-orange-500" /> },
];

const difficultyColor: Record<string, string> = {
    "Extreme": "bg-red-500/20 text-red-400 border-red-500/30",
    "Hard": "bg-orange-500/20 text-orange-400 border-orange-500/30",
    "Medium": "bg-yellow-500/20 text-yellow-500 border-yellow-500/30",
};

export default function ExamModePage() {
    const { user, profile } = useAuth();
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    return (
        <div className="min-h-screen bg-background text-foreground">

            {/* ===== HERO SECTION ===== */}
            <section className="relative overflow-hidden border-b border-white/5 py-20 px-4">
                {/* Background glow orbs */}
                <div className="absolute top-0 left-1/4 w-[600px] h-[300px] bg-destructive/10 rounded-full blur-[120px] -z-10 pointer-events-none" />
                <div className="absolute bottom-0 right-1/4 w-[400px] h-[200px] bg-primary/10 rounded-full blur-[100px] -z-10 pointer-events-none" />

                <div className="container mx-auto max-w-5xl text-center">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="inline-flex items-center gap-2 bg-destructive/10 border border-destructive/30 text-destructive px-4 py-2 rounded-full text-sm font-bold mb-8 uppercase tracking-widest">
                            <ShieldAlert className="w-4 h-4" />
                            Strict Proctored Environment
                        </div>

                        <h1 className="text-6xl md:text-8xl font-black mb-6 leading-none tracking-tight">
                            EXAM{" "}
                            <span className="bg-gradient-to-r from-destructive via-orange-500 to-primary bg-clip-text text-transparent">
                                MODE
                            </span>
                        </h1>
                        <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-10 leading-relaxed">
                            Simulate real exam pressure with fullscreen lockdown, anti-cheat monitoring, and negative marking. Train like you compete.
                        </p>

                        {user ? (
                            <div className="flex items-center justify-center gap-2 text-sm bg-green-500/10 border border-green-500/20 text-green-400 px-5 py-3 rounded-full w-fit mx-auto">
                                <CheckCircle2 className="w-4 h-4" />
                                Logged in as <strong>{profile?.displayName}</strong> — Ready to start
                            </div>
                        ) : (
                            <Link
                                href="/auth"
                                className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold px-8 py-4 rounded-full text-lg transition-transform hover:scale-105 shadow-[0_0_30px_rgba(124,58,237,0.4)]"
                            >
                                Sign In to Take Exams <ArrowRight className="w-5 h-5" />
                            </Link>
                        )}
                    </motion.div>

                    {/* Platform Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                        className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16"
                    >
                        {STATS.map((stat, i) => (
                            <div key={i} className="p-5 bg-secondary/20 border border-white/5 rounded-2xl text-center">
                                <div className="flex justify-center mb-2">{stat.icon}</div>
                                <div className="text-3xl font-black mb-1">{stat.value}</div>
                                <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{stat.label}</div>
                            </div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ===== EXAM SELECTION ===== */}
            <section className="py-20 px-4">
                <div className="container mx-auto max-w-6xl">
                    <div className="flex items-center gap-4 mb-12">
                        <Brain className="w-8 h-8 text-primary" />
                        <div>
                            <h2 className="text-3xl font-black">Choose Your Exam</h2>
                            <p className="text-muted-foreground">All tests follow official exam patterns with real-time proctoring.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {EXAM_CATEGORIES.map((exam, i) => (
                            <motion.div
                                key={exam.id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                onMouseEnter={() => setHoveredId(exam.id)}
                                onMouseLeave={() => setHoveredId(null)}
                            >
                                <Link
                                    href={user ? exam.href : "/auth"}
                                    className={`group block p-8 bg-secondary/20 border rounded-3xl transition-all duration-300
                                        ${hoveredId === exam.id
                                            ? `border-white/20 shadow-2xl ${exam.glow} scale-[1.01]`
                                            : "border-white/5 hover:border-white/10"
                                        }`}
                                >
                                    <div className="flex items-start justify-between mb-6">
                                        <div className="flex items-center gap-4">
                                            <div className={`text-4xl p-3 rounded-2xl bg-gradient-to-br ${exam.color} bg-opacity-10`}>
                                                {exam.icon}
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-black group-hover:text-white transition-colors">{exam.title}</h3>
                                                <p className="text-muted-foreground text-sm font-medium">{exam.subtitle}</p>
                                            </div>
                                        </div>
                                        <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full border ${difficultyColor[exam.difficulty]}`}>
                                            {exam.difficulty}
                                        </span>
                                    </div>

                                    <p className="text-muted-foreground mb-6 leading-relaxed">{exam.description}</p>

                                    <div className="flex items-center justify-between">
                                        <div className="flex gap-6 text-sm">
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Clock className="w-4 h-4 text-primary" />
                                                <span className="font-medium">{exam.duration}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Star className="w-4 h-4 text-yellow-500" />
                                                <span className="font-medium">{exam.questions} Questions</span>
                                            </div>
                                        </div>

                                        <div className={`flex items-center gap-2 text-sm font-bold transition-all duration-300 bg-gradient-to-r ${exam.color} bg-clip-text text-transparent`}>
                                            {user ? "Start Exam" : "Sign In"} <ChevronRight className={`w-4 h-4 transition-transform ${hoveredId === exam.id ? "translate-x-1" : ""}`} style={{ color: "inherit" }} />
                                        </div>
                                    </div>

                                    {/* Hover gradient bar */}
                                    <div className={`mt-6 h-1 rounded-full bg-gradient-to-r ${exam.color} transition-all duration-300 ${hoveredId === exam.id ? "opacity-100" : "opacity-0"}`} />
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== RULES SECTION ===== */}
            <section className="py-16 px-4 border-t border-white/5 bg-destructive/5">
                <div className="container mx-auto max-w-4xl">
                    <div className="flex items-center gap-4 mb-10">
                        <ShieldAlert className="w-8 h-8 text-destructive" />
                        <div>
                            <h2 className="text-3xl font-black">Exam Rules & Proctoring</h2>
                            <p className="text-muted-foreground">All violations are permanently logged to your account.</p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        {RULES.map((rule, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.08 }}
                                className="flex items-center gap-4 p-5 bg-secondary/20 border border-white/5 rounded-2xl"
                            >
                                <div className="shrink-0">{rule.icon}</div>
                                <p className="text-sm font-medium text-muted-foreground leading-relaxed">{rule.text}</p>
                            </motion.div>
                        ))}
                    </div>

                    {user && (
                        <div className="mt-10 text-center">
                            <Link
                                href="/exam/jee-advanced-1"
                                className="inline-flex items-center gap-3 bg-destructive hover:bg-destructive/90 text-white font-black text-lg px-12 py-5 rounded-full shadow-[0_0_40px_rgba(220,38,38,0.4)] transition-transform hover:scale-105 uppercase tracking-wider"
                            >
                                <ShieldAlert className="w-6 h-6" />
                                I Understand — Start Exam
                            </Link>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
