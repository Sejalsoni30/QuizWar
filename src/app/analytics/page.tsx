"use client";

import { motion } from "framer-motion";
import { CheckCircle2, XCircle, BrainCircuit, Target, Trophy, Clock, Zap, ArrowRight, Share2 } from "lucide-react";
import Link from "next/link";
import { useQuizStore } from "@/store/useQuizStore";
import { useMemo } from "react";
export default function AnalyticsPage() {
    const { lastResult } = useQuizStore();

    const result = useMemo(() => {
        if (lastResult) {
            const topicStats: Record<string, { c: number, t: number }> = {};
            lastResult.answers.forEach(a => {
                if (!topicStats[a.topic]) topicStats[a.topic] = { c: 0, t: 0 };
                topicStats[a.topic].t++;
                if (a.correct) topicStats[a.topic].c++;
            });

            const weakTopics: string[] = [];
            const strongTopics: string[] = [];
            Object.keys(topicStats).forEach(topic => {
                if (topicStats[topic].c / topicStats[topic].t < 0.6) weakTopics.push(topic);
                else strongTopics.push(topic);
            });

            return {
                ...lastResult,
                rankPrediction: "Top 20%", // Mocked rank
                weakTopics,
                strongTopics
            };
        }

        // Fallback for direct URL hits
        return {
            score: 85,
            totalXp: 150,
            timeSpent: "12:45",
            accuracy: 85,
            rankPrediction: "Top 15%",
            weakTopics: ["Next.js Routing", "React Context"],
            strongTopics: ["TailwindCSS", "Zustand"],
            answers: [
                { q: "What is the Virtual DOM in React?", correct: true, topic: "React" },
                { q: "Which hook is used for side effects?", correct: true, topic: "React" },
                { q: "Zustand is primarily used for:", correct: true, topic: "Zustand" },
                { q: "Tailwind CSS uses what approach to styling?", correct: true, topic: "TailwindCSS" },
                { q: "App Router fetch cache default?", correct: false, topic: "Next.js Routing" },
            ]
        };
    }, [lastResult]);

    return (
        <div className="container mx-auto px-4 py-8 max-w-5xl">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row items-center justify-between p-8 rounded-3xl bg-secondary/30 border border-white/5 mb-8"
            >
                <div>
                    <h1 className="text-3xl font-bold mb-2">Quiz Completed!</h1>
                    <p className="text-muted-foreground flex items-center gap-2">
                        <Target className="w-5 h-5 text-primary" /> React Practice Midterm
                    </p>
                </div>

                <div className="mt-6 md:mt-0 flex gap-4">
                    <button className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium flex items-center gap-2 transition-colors">
                        <Share2 className="w-5 h-5" /> Challenge Friend
                    </button>
                    <Link href="/dashboard" className="px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold flex items-center gap-2 transition-colors">
                        Continue <ArrowRight className="w-5 h-5" />
                    </Link>
                </div>
            </motion.div>

            {/* Main Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <StatCard delay={0.1} icon={<Zap className="w-6 h-6 text-yellow-500" />} label="Accuracy" value={`${result.accuracy}%`} />
                <StatCard delay={0.2} icon={<Trophy className="w-6 h-6 text-primary" />} label="XP Earned" value={`+${result.totalXp}`} />
                <StatCard delay={0.3} icon={<Clock className="w-6 h-6 text-blue-500" />} label="Time Spent" value={result.timeSpent} />
                <StatCard delay={0.4} icon={<Target className="w-6 h-6 text-green-500" />} label="Predicted Rank" value={result.rankPrediction} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Ai Analysis Panel */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="md:col-span-1 space-y-8"
                >
                    <div className="p-6 rounded-3xl bg-primary/10 border border-primary/20 relative overflow-hidden">
                        <BrainCircuit className="absolute -right-4 -bottom-4 w-32 h-32 text-primary opacity-10" />
                        <h3 className="font-bold text-lg mb-4 text-primary flex items-center gap-2">
                            <BrainCircuit className="w-5 h-5" /> AI Analysis
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <h4 className="text-sm font-semibold text-destructive mb-2 uppercase tracking-wider">Weak Topics</h4>
                                <div className="flex flex-wrap gap-2">
                                    {result.weakTopics.map(t => (
                                        <span key={t} className="text-xs bg-destructive/10 text-destructive border border-destructive/20 px-3 py-1 rounded-full">{t}</span>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-green-500 mb-2 uppercase tracking-wider">Strong Topics</h4>
                                <div className="flex flex-wrap gap-2">
                                    {result.strongTopics.map(t => (
                                        <span key={t} className="text-xs bg-green-500/10 text-green-500 border border-green-500/20 px-3 py-1 rounded-full">{t}</span>
                                    ))}
                                </div>
                            </div>

                            <div className="mt-6 pt-4 border-t border-primary/20">
                                <p className="text-sm text-primary/80 leading-relaxed font-medium">
                                    &quot;You have a solid grasp on React foundations, but you need to review the Next.js App Router caching mechanisms.&quot;
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Question Breakdown */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    className="md:col-span-2 space-y-4"
                >
                    <h3 className="text-xl font-bold mb-6">Detailed Overview</h3>

                    <div className="overflow-hidden rounded-3xl border border-white/5 bg-secondary/20">
                        {result.answers.map((ans, idx) => (
                            <div key={idx} className={`p-4 flex items-start gap-4 border-b border-white/5 last:border-0 ${!ans.correct && 'bg-destructive/5'}`}>
                                <div className="mt-1">
                                    {ans.correct ? (
                                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                                    ) : (
                                        <XCircle className="w-5 h-5 text-destructive" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <p className={`font-medium ${!ans.correct && 'text-red-100'}`}>{ans.q}</p>
                                    <p className="text-sm text-muted-foreground mt-1">Topic: {ans.topic}</p>
                                </div>
                                {!ans.correct && (
                                    <button className="text-xs font-bold text-primary hover:underline self-center whitespace-nowrap">
                                        Review Topic
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}

function StatCard({ delay, icon, label, value }: { delay: number, icon: React.ReactNode, label: string, value: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay }}
            className="p-6 rounded-3xl bg-secondary/30 border border-white/5 flex flex-col items-center justify-center text-center gap-2"
        >
            <div className="p-3 bg-white/5 rounded-2xl mb-2">{icon}</div>
            <div className="text-3xl font-black">{value}</div>
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-widest">{label}</div>
        </motion.div>
    );
}
