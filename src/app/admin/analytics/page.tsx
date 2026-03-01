import {
    BarChart3, TrendingUp, AlertCircle, Clock, CheckCircle2, XCircle
} from "lucide-react";

const HARD_QUESTIONS = [
    { text: "What is the time complexity of QuickSort in the worst case?", accuracy: "12%", topic: "Algorithms", quiz: "CS Fundamentals" },
    { text: "Explain the mechanism of Action Potentials in neurons.", accuracy: "18%", topic: "Biology", quiz: "NEET Biology 101" },
    { text: "Solve: ∫ x*e^x dx", accuracy: "22%", topic: "Calculus", quiz: "JEE Advanced Math" },
];

export default function AdminAnalytics() {
    return (
        <div className="space-y-8 animate-in fade-in duration-500">

            {/* Header */}
            <div>
                <h1 className="text-4xl font-black mb-2">Analytics & Insights</h1>
                <p className="text-muted-foreground text-lg">Deep drill-down into platform performance, completion rates, and historical data.</p>
            </div>

            {/* Main Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Completion Rates Area */}
                <div className="bg-secondary/20 border border-white/5 rounded-3xl p-6 min-h-[350px] flex flex-col">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <TrendingUp className="text-green-500 w-5 h-5" /> Quiz Completion Rates
                    </h2>
                    <div className="flex-1 border border-dashed border-white/10 rounded-xl flex items-center justify-center bg-black/20">
                        <div className="text-center text-muted-foreground">
                            <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-30" />
                            <p>Recharts AreaChart Placeholder</p>
                            <p className="text-xs">Avg Completion: 68%</p>
                        </div>
                    </div>
                </div>

                {/* Score Distribution */}
                <div className="bg-secondary/20 border border-white/5 rounded-3xl p-6 min-h-[350px] flex flex-col">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <BarChart3 className="text-primary w-5 h-5" /> Average Score Distribution
                    </h2>
                    <div className="flex-1 border border-dashed border-white/10 rounded-xl flex items-center justify-center bg-black/20">
                        <div className="text-center text-muted-foreground">
                            <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-30" />
                            <p>Recharts BarChart Placeholder</p>
                            <div className="flex gap-4 mt-4 justify-center text-xs font-bold">
                                <span className="text-red-400">0-40%: 15%</span>
                                <span className="text-yellow-500">40-70%: 55%</span>
                                <span className="text-green-500">70-100%: 30%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* AI Insights & Hard Questions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Most Skipped/Failed Questions */}
                <div className="lg:col-span-2 space-y-4">
                    <h2 className="text-2xl font-black flex items-center gap-2">
                        <AlertCircle className="text-destructive w-6 h-6" /> Toughest Questions
                    </h2>
                    <p className="text-muted-foreground text-sm mb-4">Questions with global accuracy below 25%. Consider reviewing these for clarity.</p>

                    <div className="space-y-4">
                        {HARD_QUESTIONS.map((q, i) => (
                            <div key={i} className="p-4 bg-secondary/10 border border-destructive/20 rounded-2xl flex flex-col sm:flex-row gap-4 justify-between sm:items-center">
                                <div className="flex-1">
                                    <div className="font-bold text-sm mb-2">{q.text}</div>
                                    <div className="flex gap-2">
                                        <span className="text-[10px] uppercase font-bold tracking-wider bg-black/50 px-2 py-1 rounded text-muted-foreground">{q.quiz}</span>
                                        <span className="text-[10px] uppercase font-bold tracking-wider bg-black/50 px-2 py-1 rounded text-primary">{q.topic}</span>
                                    </div>
                                </div>
                                <div className="shrink-0 flex flex-col items-end">
                                    <div className="text-2xl font-black text-destructive">{q.accuracy}</div>
                                    <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Accuracy</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Stats Sidebar */}
                <div className="space-y-4">
                    <div className="p-6 bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 rounded-3xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[50px]" />
                        <h3 className="text-lg font-bold mb-4 relative z-10">AI Platform Summary</h3>
                        <ul className="space-y-4 relative z-10 text-sm">
                            <li className="flex gap-3">
                                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                                <span><strong className="text-white">Coding Quizzes</strong> have seen a 45% spike in attempts this week.</span>
                            </li>
                            <li className="flex gap-3">
                                <XCircle className="w-5 h-5 text-destructive shrink-0" />
                                <span><strong className="text-white">Aptitude</strong> category has the highest drop-off rate mid-quiz (22%).</span>
                            </li>
                            <li className="flex gap-3">
                                <Clock className="w-5 h-5 text-yellow-500 shrink-0" />
                                <span>Users average <strong className="text-white">4m 12s</strong> on Level 3 Logic Puzzles.</span>
                            </li>
                        </ul>
                    </div>
                </div>

            </div>
        </div>
    );
}
