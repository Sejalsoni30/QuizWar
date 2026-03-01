"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/contexts/AuthContext";
import { examQuestions, examMeta, ExamQuestion } from "@/lib/data/examQuestions";
import { rtdb } from "@/lib/firebase/config";
import { ref, update, get } from "firebase/database";
import {
    Clock, CheckCircle2, XCircle, ChevronRight,
    Trophy, Zap, Brain, AlertTriangle, BarChart2
} from "lucide-react";

const SECONDS_PER_Q = 300; // 5 minutes

type Phase = "setup" | "exam" | "results";

export default function ExamSessionPage() {
    const params = useParams();
    const router = useRouter();
    const { user, profile } = useAuth();

    const categoryId = params.category as string;
    const allQuestions = examQuestions[categoryId] ?? [];
    const meta = examMeta[categoryId];

    const [phase, setPhase] = useState<Phase>("setup");
    const [selectedCount, setSelectedCount] = useState(20);
    const [questions, setQuestions] = useState<ExamQuestion[]>([]);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [timeLeft, setTimeLeft] = useState(SECONDS_PER_Q);
    const [xpEarned, setXpEarned] = useState(0);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // 404 guard
    if (!meta || allQuestions.length === 0) {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center text-center px-4">
                <AlertTriangle className="w-16 h-16 text-destructive mb-4" />
                <h2 className="text-3xl font-black mb-2">Exam Not Found</h2>
                <button onClick={() => router.push("/exam")} className="mt-4 px-6 py-3 bg-primary text-white rounded-xl font-bold">Back to Exam Hub</button>
            </div>
        );
    }

    const startExam = () => {
        // Shuffle and pick selectedCount questions
        const shuffled = [...allQuestions].sort(() => Math.random() - 0.5).slice(0, selectedCount);
        setQuestions(shuffled);
        setCurrentIdx(0);
        setAnswers({});
        setTimeLeft(SECONDS_PER_Q);
        setPhase("exam");
    };

    // Timer countdown per question
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useEffect(() => {
        if (phase !== "exam") return;
        if (timerRef.current) clearInterval(timerRef.current);
        setTimeLeft(SECONDS_PER_Q);

        timerRef.current = setInterval(() => {
            setTimeLeft(t => {
                if (t <= 1) {
                    clearInterval(timerRef.current!);
                    handleNextQuestion();
                    return 0;
                }
                return t - 1;
            });
        }, 1000);
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentIdx, phase]);

    const handleAnswer = (optIdx: number) => {
        if (answers[currentIdx] !== undefined) return; // already answered
        setAnswers(prev => ({ ...prev, [currentIdx]: optIdx }));
    };

    const handleNextQuestion = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        if (currentIdx < questions.length - 1) {
            setCurrentIdx(i => i + 1);
        } else {
            finishExam();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentIdx, questions.length]);

    const finishExam = async () => {
        if (timerRef.current) clearInterval(timerRef.current);
        setPhase("results");

        // Calculate score
        let correct = 0;
        questions.forEach((q, idx) => {
            if (answers[idx] === q.correct) correct++;
        });

        const xp = correct * (meta?.xpPerCorrect ?? 15);
        setXpEarned(xp);

        // Update RTDB user XP
        if (user?.uid && xp > 0) {
            try {
                const userRef = ref(rtdb, `users/${user.uid}`);
                const snap = await get(userRef);
                if (snap.exists()) {
                    const currentXp = snap.val().xp ?? 0;
                    const currentLevel = snap.val().level ?? 1;
                    const newXp = currentXp + xp;
                    const newLevel = Math.floor(newXp / 500) + 1;
                    await update(userRef, { xp: newXp, level: newLevel });
                }
            } catch { /* silent */ }
        }
    };

    const correctCount = questions.filter((q, i) => answers[i] === q.correct).length;
    const wrongCount = questions.filter((q, i) => answers[i] !== undefined && answers[i] !== q.correct).length;
    const skippedCount = questions.length - correctCount - wrongCount;
    const pct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

    const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

    // ── SETUP PHASE ─────────────────────────────────────────────────────────
    if (phase === "setup") {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-lg bg-secondary/20 border border-white/10 rounded-3xl p-10 text-center"
                >
                    <Brain className="w-12 h-12 text-primary mx-auto mb-4" />
                    <h1 className="text-3xl font-black mb-2">{meta.title}</h1>
                    <p className="text-muted-foreground mb-8">5 minutes per question • {meta.xpPerCorrect} XP per correct answer</p>

                    <div className="mb-8">
                        <p className="font-bold mb-4 text-left">How many questions?</p>
                        <div className="grid grid-cols-4 gap-3">
                            {[20, 30, 40, 50].map(n => (
                                <button
                                    key={n}
                                    onClick={() => setSelectedCount(n)}
                                    className={`py-4 rounded-2xl font-black text-xl transition-all border-2 ${selectedCount === n ? "bg-primary border-primary text-white shadow-[0_0_20px_rgba(124,58,237,0.4)]" : "bg-secondary/40 border-white/10 hover:border-primary/50"}`}
                                >
                                    {n}
                                </button>
                            ))}
                        </div>
                        <p className="text-xs text-muted-foreground mt-3">Total time: {fmt(selectedCount * SECONDS_PER_Q)}</p>
                    </div>

                    <div className="space-y-2 text-sm text-left text-muted-foreground mb-8">
                        <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-400" /> +{meta.xpPerCorrect} XP per correct answer</div>
                        <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-blue-400" /> 5 minutes per question — auto-advances on timeout</div>
                        <div className="flex items-center gap-2"><BarChart2 className="w-4 h-4 text-purple-400" /> XP is added to your Dashboard after the exam</div>
                    </div>

                    <button
                        onClick={startExam}
                        className="w-full py-4 bg-primary text-white font-black text-xl rounded-2xl hover:bg-primary/90 shadow-[0_0_30px_rgba(124,58,237,0.4)] hover:scale-105 transition-transform flex items-center justify-center gap-3"
                    >
                        <Zap className="w-6 h-6" /> Start {selectedCount} Questions
                    </button>
                </motion.div>
            </div>
        );
    }

    // ── RESULTS PHASE ───────────────────────────────────────────────────────
    if (phase === "results") {
        const grade = pct >= 90 ? "S" : pct >= 75 ? "A" : pct >= 60 ? "B" : pct >= 45 ? "C" : "D";
        const gradeColor = pct >= 90 ? "text-yellow-400" : pct >= 75 ? "text-green-400" : pct >= 60 ? "text-blue-400" : pct >= 45 ? "text-orange-400" : "text-red-400";

        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-2xl"
                >
                    {/* Grade card */}
                    <div className="p-10 rounded-3xl bg-secondary/20 border border-white/10 text-center mb-6">
                        <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-black mb-2">{meta.title} — Results</h2>
                        <div className={`text-8xl font-black mb-2 ${gradeColor}`}>{grade}</div>
                        <div className="text-5xl font-black mb-4">{pct}%</div>
                        <div className="grid grid-cols-3 gap-4 mt-6">
                            <div className="p-4 rounded-2xl bg-green-500/10 border border-green-500/20">
                                <div className="text-3xl font-black text-green-400">{correctCount}</div>
                                <div className="text-xs text-muted-foreground uppercase font-bold mt-1">Correct</div>
                            </div>
                            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20">
                                <div className="text-3xl font-black text-red-400">{wrongCount}</div>
                                <div className="text-xs text-muted-foreground uppercase font-bold mt-1">Wrong</div>
                            </div>
                            <div className="p-4 rounded-2xl bg-yellow-500/10 border border-yellow-500/20">
                                <div className="text-3xl font-black text-yellow-400">{skippedCount}</div>
                                <div className="text-xs text-muted-foreground uppercase font-bold mt-1">Skipped</div>
                            </div>
                        </div>

                        {xpEarned > 0 && (
                            <motion.div
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.5 }}
                                className="mt-6 p-4 rounded-2xl bg-primary/20 border border-primary/30 font-black text-xl text-primary"
                            >
                                <Zap className="w-6 h-6 inline mr-2" />+{xpEarned} XP earned! Dashboard updated ✓
                            </motion.div>
                        )}
                    </div>

                    {/* Answer Review */}
                    <div className="bg-secondary/10 border border-white/5 rounded-3xl overflow-hidden">
                        <div className="p-5 border-b border-white/5">
                            <h3 className="font-black text-lg">Answer Review</h3>
                        </div>
                        <div className="max-h-[400px] overflow-y-auto divide-y divide-white/5">
                            {questions.map((q, idx) => {
                                const userAns = answers[idx];
                                const correct = userAns === q.correct;
                                const skipped = userAns === undefined;
                                return (
                                    <div key={idx} className="p-5">
                                        <div className="flex items-start gap-3 mb-3">
                                            {skipped ? <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5 shrink-0" /> :
                                                correct ? <CheckCircle2 className="w-5 h-5 text-green-400 mt-0.5 shrink-0" /> :
                                                    <XCircle className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />}
                                            <div className="flex-1">
                                                <p className="text-xs font-bold text-muted-foreground uppercase mb-1">{q.topic} • Q{idx + 1}</p>
                                                <p className="font-medium text-sm">{q.text}</p>
                                            </div>
                                        </div>
                                        <div className="ml-8 space-y-1 text-sm">
                                            <p className="text-green-400 font-bold">✓ Correct: {q.options[q.correct]}</p>
                                            {!skipped && !correct && <p className="text-red-400">✗ Your answer: {q.options[userAns]}</p>}
                                            <p className="text-muted-foreground italic text-xs">{q.explanation}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex gap-4 mt-6">
                        <button onClick={startExam} className="flex-1 py-4 bg-secondary/40 border border-white/10 rounded-2xl font-bold hover:bg-secondary/60 transition-colors">
                            Retry Exam
                        </button>
                        <button onClick={() => router.push("/dashboard")} className="flex-1 py-4 bg-primary text-white rounded-2xl font-black hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
                            <BarChart2 className="w-5 h-5" /> View Dashboard
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    // ── EXAM PHASE ──────────────────────────────────────────────────────────
    const q = questions[currentIdx];
    const userAns = answers[currentIdx];
    const answered = userAns !== undefined;
    const timerPct = (timeLeft / SECONDS_PER_Q) * 100;
    const timerColor = timeLeft > 120 ? "bg-primary" : timeLeft > 60 ? "bg-yellow-500" : "bg-red-500";

    return (
        <div className="min-h-[calc(100vh-4rem)] flex flex-col">
            {/* Header bar */}
            <div className="sticky top-16 z-10 flex items-center justify-between px-6 py-3 bg-background/90 backdrop-blur-xl border-b border-white/5">
                <div className="flex items-center gap-4">
                    <span className="font-black text-primary">{meta.title}</span>
                    <span className="text-sm text-muted-foreground">Q {currentIdx + 1}/{questions.length}</span>
                </div>
                <div className={`flex items-center gap-2 font-black text-xl ${timeLeft <= 60 ? "text-red-500 animate-pulse" : "text-white"}`}>
                    <Clock className="w-5 h-5" /> {fmt(timeLeft)}
                </div>
            </div>

            {/* Timer bar */}
            <div className="h-1.5 bg-white/5">
                <motion.div className={`h-full ${timerColor} transition-colors`} animate={{ width: `${timerPct}%` }} transition={{ duration: 0.5 }} />
            </div>

            {/* Question area */}
            <div className="flex-1 flex flex-col lg:flex-row">
                {/* Main Q panel */}
                <div className="flex-1 p-8 max-w-3xl mx-auto w-full">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIdx}
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -30 }}
                            transition={{ duration: 0.2 }}
                        >
                            <div className="mb-2 text-xs font-bold text-primary uppercase tracking-widest">{q.topic}</div>
                            <h2 className="text-2xl font-black mb-8 leading-tight">{q.text}</h2>

                            <div className="space-y-4">
                                {q.options.map((opt, idx) => {
                                    let cls = "w-full p-5 rounded-2xl border-2 flex items-center gap-4 text-left font-bold transition-all ";
                                    if (answered) {
                                        if (idx === q.correct) cls += "bg-green-500/20 border-green-500 text-green-300";
                                        else if (idx === userAns) cls += "bg-red-500/20 border-red-500 text-red-300";
                                        else cls += "bg-secondary/10 border-white/5 opacity-40";
                                    } else {
                                        cls += "bg-secondary/20 border-white/10 hover:bg-secondary/40 hover:border-primary/50 cursor-pointer hover:scale-[1.01]";
                                    }
                                    return (
                                        <motion.button key={idx} whileTap={!answered ? { scale: 0.98 } : {}} onClick={() => handleAnswer(idx)} className={cls} disabled={answered}>
                                            <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center font-black shrink-0 text-sm">
                                                {String.fromCharCode(65 + idx)}
                                            </span>
                                            <span className="flex-1">{opt}</span>
                                            {answered && idx === q.correct && <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />}
                                            {answered && idx === userAns && idx !== q.correct && <XCircle className="w-5 h-5 text-red-400 shrink-0" />}
                                        </motion.button>
                                    );
                                })}
                            </div>

                            {answered && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 p-4 rounded-2xl bg-secondary/30 border border-white/10">
                                    <p className="text-sm text-muted-foreground"><span className="font-bold text-white">Explanation: </span>{q.explanation}</p>
                                </motion.div>
                            )}

                            <div className="mt-8 flex justify-end">
                                <button
                                    onClick={handleNextQuestion}
                                    className="px-8 py-4 bg-primary text-white font-black rounded-2xl flex items-center gap-2 hover:bg-primary/90 transition-all hover:scale-105 shadow-[0_0_20px_rgba(124,58,237,0.3)]"
                                >
                                    {currentIdx < questions.length - 1 ? "Next Question" : "Finish Exam"} <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Question palette */}
                <div className="lg:w-72 border-t lg:border-t-0 lg:border-l border-white/5 p-6">
                    <h3 className="font-black mb-4 text-sm uppercase tracking-widest text-muted-foreground">Question Palette</h3>
                    <div className="grid grid-cols-5 gap-2">
                        {questions.map((_, idx) => {
                            const ans = answers[idx];
                            const isCurrent = idx === currentIdx;
                            const isCorrect = ans === questions[idx].correct;
                            let cls = "w-10 h-10 rounded-xl text-xs font-black border-2 transition-all ";
                            if (isCurrent) cls += "bg-primary border-primary text-white scale-110 shadow-[0_0_10px_rgba(124,58,237,0.4)]";
                            else if (ans !== undefined) cls += isCorrect ? "bg-green-500/20 border-green-500 text-green-300" : "bg-red-500/20 border-red-500 text-red-300";
                            else cls += "bg-secondary/20 border-white/10 text-muted-foreground hover:border-primary/40";
                            return <button key={idx} onClick={() => { if (timerRef.current) clearInterval(timerRef.current); setCurrentIdx(idx); }} className={cls}>{idx + 1}</button>;
                        })}
                    </div>
                    <div className="mt-6 space-y-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-green-500/20 border border-green-500" /> Correct</div>
                        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-red-500/20 border border-red-500" /> Wrong</div>
                        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-secondary/20 border border-white/10" /> Not answered</div>
                        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-primary border border-primary" /> Current</div>
                    </div>
                    <button onClick={finishExam} className="w-full mt-6 py-3 rounded-2xl bg-destructive/20 border border-destructive/30 text-destructive font-bold text-sm hover:bg-destructive/30 transition-colors">
                        Submit Exam Early
                    </button>
                </div>
            </div>
        </div>
    );
}
