"use client";
/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, react/no-unescaped-entities */

import { useAuth } from "@/lib/contexts/AuthContext";
import { useQuizStore } from "@/store/useQuizStore";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Timer from "@/components/ui/Timer";
import { AlertCircle, ChevronLeft, ChevronRight, Flag, MonitorOff, Send, Target, ShieldAlert, AlertTriangle } from "lucide-react";

// Exam Simulator Question Dataset (Harder)
const examQuestions = [
    {
        id: "ex1",
        text: "In React, what is the primary purpose of the useLayoutEffect hook compared to useEffect?",
        type: "mcq",
        options: [
            "It runs asynchronously to avoid blocking the visual update.",
            "It fires synchronously after all DOM mutations but before the browser paints.",
            "It is used exclusively for fetching layout definitions from a server.",
            "It replaces useEffect in Next.js Server Components."
        ],
        correctAnswer: "It fires synchronously after all DOM mutations but before the browser paints.",
        topic: "React Hooks"
    },
    {
        id: "ex2",
        text: "Which of the following approaches definitively prevents a child component from re-rendering if its props have not changed?",
        type: "mcq",
        options: [
            "Wrapping the component in React.Fragment",
            "Using the useTransition hook",
            "Wrapping the component in React.memo",
            "Passing an inline object as a prop"
        ],
        correctAnswer: "Wrapping the component in React.memo",
        topic: "Performance Optimization"
    },
    {
        id: "ex3",
        text: "In Next.js 14 App Router, how do you force a deeply nested Server Component to opt out of static rendering and dynamically render at request time?",
        type: "mcq",
        options: [
            "Export const dynamic = 'force-dynamic';",
            "Use the useState hook inside the component.",
            "Add 'use client' at the top of the file.",
            "Import headers() from 'next/headers' and call it."
        ],
        correctAnswer: "Import headers() from 'next/headers' and call it.",
        topic: "Next.js App Router"
    }
];

export default function RealExamSimulator() {
    const { user } = useAuth();
    const router = useRouter();
    const params = useParams();

    // Exam State
    const [examStarted, setExamStarted] = useState(false);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});

    // Anti-Cheat State
    const [violations, setViolations] = useState(0);
    const [showWarningModal, setShowWarningModal] = useState(false);
    const [warningMessage, setWarningMessage] = useState("");

    const currentQ = examQuestions[currentQuestionIndex];

    // --- 🚨 ANTI-CHEAT MECHANISMS 🚨 ---
    useEffect(() => {
        if (!examStarted) return;

        const handleVisibilityChange = () => {
            if (document.hidden) {
                // User switched tabs or minimized
                setViolations(prev => {
                    const newCount = prev + 1;
                    if (newCount >= 3) {
                        alert("EXAM TERMINATED: Maximum violations exceeded.");
                        forceSubmit();
                    } else {
                        setWarningMessage("Tab switching is strictly prohibited! This incident has been recorded.");
                        setShowWarningModal(true);
                    }
                    return newCount;
                });
            }
        };

        const handleFullscreenChange = () => {
            if (!document.fullscreenElement) {
                // User exited fullscreen
                setViolations(prev => {
                    const newCount = prev + 1;
                    if (newCount >= 3) {
                        alert("EXAM TERMINATED: Maximum violations exceeded.");
                        forceSubmit();
                    } else {
                        setWarningMessage("You exited Fullscreen Mode! Return to Fullscreen immediately to continue the exam.");
                        setShowWarningModal(true);
                    }
                    return newCount;
                });
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        document.addEventListener("fullscreenchange", handleFullscreenChange);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
        };
    }, [examStarted]);

    // Handle initial entry (Requires user interaction to enter Fullscreen)
    const beginExam = async () => {
        try {
            await document.documentElement.requestFullscreen();
            setExamStarted(true);
        } catch (err) {
            console.error("Fullscreen blocked:", err);
            alert("You must allow Fullscreen Mode to take this exam.");
        }
    };

    const handleOptionSelect = (opt: string) => {
        setAnswers(prev => ({ ...prev, [currentQ.id]: opt }));
    };

    const toggleReview = () => {
        setMarkedForReview(prev => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }));
    };

    const forceSubmit = () => {
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => { });
        }

        let correctCount = 0;
        let incorrectCount = 0;

        const mappedAnswers = examQuestions.map(q => {
            const userAnswer = answers[q.id];
            const isCorrect = userAnswer === q.correctAnswer;

            if (userAnswer) {
                if (isCorrect) correctCount++;
                else incorrectCount++;
            }

            return {
                q: q.text,
                correct: isCorrect,
                topic: q.topic
            };
        });

        // Negative Marking: +4 for correct, -1 for incorrect
        const calculatedScore = (correctCount * 4) - (incorrectCount * 1);
        const accuracy = Math.round((correctCount / examQuestions.length) * 100) || 0;
        const totalXp = Math.max(0, calculatedScore * 50); // XP based on rigorous score

        useQuizStore.getState().setLastResult({
            score: calculatedScore,
            totalXp,
            timeSpent: "15:00", // Demo logic
            accuracy,
            answers: mappedAnswers
        });

        router.push(`/analytics`);
    };

    if (!user) return null;

    // PRE-EXAM SHIELD SCREEN
    if (!examStarted) {
        return (
            <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 text-center select-none"
                onContextMenu={(e) => e.preventDefault()}
            >
                <ShieldAlert className="w-24 h-24 text-destructive mb-6 animate-pulse" />
                <h1 className="text-4xl font-black mb-4 uppercase tracking-widest text-destructive">Strict Exam Mode</h1>
                <p className="text-xl text-muted-foreground mb-8 max-w-2xl">
                    You are about to enter a highly secure testing environment.
                    <strong className="text-white block mt-4 items-center">
                        🚨 RULES OF ENGAGEMENT 🚨
                    </strong>
                </p>
                <div className="text-left space-y-4 mb-12 text-muted-foreground bg-white/5 p-8 rounded-2xl border border-destructive/20 shadow-[0_0_30px_rgba(220,38,38,0.1)]">
                    <p className="flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                        <span>The browser will lock into <strong>Fullscreen Mode</strong>.</span>
                    </p>
                    <p className="flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                        <span><strong>Copying, Pasting, and Right-Clicking</strong> are completely disabled.</span>
                    </p>
                    <p className="flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                        <span><strong>Tab Switching will be detected.</strong> 3 violations result in immediate failure.</span>
                    </p>
                    <p className="flex items-center gap-3 text-red-400 font-bold mt-4 pt-4 border-t border-white/5">
                        <AlertCircle className="w-5 h-5" />
                        <span>NEGATIVE MARKING APPLIES: +4 per correct, -1 per incorrect.</span>
                    </p>
                </div>

                <button
                    onClick={beginExam}
                    className="px-12 py-5 bg-destructive hover:bg-destructive/90 text-white font-black text-xl rounded-full shadow-[0_0_40px_rgba(220,38,38,0.5)] transition-transform active:scale-95 uppercase tracking-wider"
                >
                    Acknowledge & Begin Exam
                </button>
            </div>
        )
    }

    return (
        <div
            className="flex flex-col h-screen bg-black overflow-hidden relative select-none"
            onCopy={(e) => e.preventDefault()}
            onContextMenu={(e) => e.preventDefault()}
            onCut={(e) => e.preventDefault()}
            onPaste={(e) => e.preventDefault()}
        >
            {/* Warning Modal (Exam Mode) */}
            <AnimatePresence>
                {showWarningModal && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 z-[100] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4 text-center"
                    >
                        <ShieldAlert className="w-32 h-32 text-destructive mb-8 animate-bounce" />
                        <h2 className="text-5xl font-black text-destructive mb-4 tracking-widest uppercase">Violation Detected</h2>
                        <p className="text-2xl text-white mb-8 max-w-2xl leading-relaxed">{warningMessage}</p>

                        <div className="bg-destructive/20 border-2 border-destructive px-8 py-4 rounded-xl mb-12">
                            <p className="text-xl font-bold text-destructive">
                                Violation {violations} of 3. Standard protocol states the exam will be auto-submitted on the 3rd strike.
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                setShowWarningModal(false);
                                document.documentElement.requestFullscreen().catch(() => { });
                            }}
                            className="px-12 py-5 bg-white text-black rounded-full font-black text-xl hover:bg-gray-200 transition-transform active:scale-95"
                        >
                            RETURN TO SECURE ENVIRONMENT
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            <header className="h-16 border-b border-white/10 px-8 flex items-center justify-between bg-zinc-950 shadow-md">
                <div className="flex items-center gap-4">
                    <ShieldAlert className="w-6 h-6 text-destructive" />
                    <h1 className="font-black tracking-widest uppercase text-destructive">Secure Exam Portal Active</h1>
                </div>
                <div className="flex items-center gap-8">
                    <div className="text-red-400 font-mono text-xl">
                        <Timer initialMinutes={15} onTimeUp={forceSubmit} isExam={true} />
                    </div>
                    <button
                        onClick={forceSubmit}
                        className="px-6 py-2 bg-white text-black hover:bg-gray-200 font-black uppercase text-sm rounded-md transition-colors"
                    >
                        Force Submit
                    </button>
                </div>
            </header>

            {/* Main Content Area */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Side: Question Area */}
                <div className="flex-1 p-12 overflow-y-auto">
                    <motion.div
                        key={currentQ.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="max-w-4xl mx-auto"
                    >
                        <div className="mb-12 flex justify-between items-center border-b border-white/5 pb-6">
                            <span className="text-sm font-bold text-white bg-white/10 px-4 py-2 rounded-md uppercase tracking-wider">
                                Question {currentQuestionIndex + 1}
                            </span>
                            <div className="flex gap-4">
                                <span className="text-green-400 text-sm font-bold bg-green-400/10 px-3 py-1 rounded">+4 Marks</span>
                                <span className="text-red-400 text-sm font-bold bg-red-400/10 px-3 py-1 rounded">-1 Mark</span>
                            </div>
                        </div>

                        <h2 className="text-3xl font-medium mb-12 leading-relaxed tracking-wide">
                            {currentQ.text}
                        </h2>

                        {/* Options */}
                        <div className="space-y-4">
                            {currentQ.options?.map((opt, i) => {
                                const isSelected = answers[currentQ.id] === opt;
                                return (
                                    <button
                                        key={i}
                                        onClick={() => handleOptionSelect(opt)}
                                        className={`w-full text-left p-6 rounded-xl border-2 transition-all flex items-center gap-6 group ${isSelected
                                            ? "bg-white/10 border-white text-white"
                                            : "bg-zinc-950 border-white/5 hover:border-white/20 text-muted-foreground hover:text-white"
                                            }`}
                                    >
                                        <div className={`w-8 h-8 rounded border-2 flex items-center justify-center font-bold text-sm transition-colors ${isSelected ? "bg-white text-black border-white" : "border-white/20"
                                            }`}>
                                            {String.fromCharCode(65 + i)}
                                        </div>
                                        <span className="text-lg">
                                            {opt}
                                        </span>
                                    </button>
                                )
                            })}
                        </div>
                    </motion.div>
                </div>

                {/* Right Side: Question Palette */}
                <div className="w-96 border-l border-white/10 bg-zinc-950 p-8 flex flex-col">
                    <h3 className="font-bold text-sm uppercase tracking-widest text-muted-foreground mb-6">
                        Navigation Matrix
                    </h3>

                    <div className="grid grid-cols-4 gap-3">
                        {examQuestions.map((q, idx) => {
                            const isAnswered = !!answers[q.id];
                            const isCurrent = currentQuestionIndex === idx;

                            let bgColor = "bg-black border-white/10 text-muted-foreground"; // Default
                            if (isAnswered) bgColor = "bg-white text-black font-black shadow-[0_0_15px_rgba(255,255,255,0.2)]";
                            if (isCurrent) bgColor += " ring-2 ring-destructive ring-offset-2 ring-offset-black border-destructive";

                            return (
                                <button
                                    key={q.id}
                                    onClick={() => setCurrentQuestionIndex(idx)}
                                    className={`aspect-square rounded flex items-center justify-center font-bold text-sm border transition-all ${bgColor}`}
                                >
                                    {idx + 1}
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-auto space-y-4 pt-8 border-t border-white/10">
                        <div className="flex items-center justify-between">
                            <button
                                disabled={currentQuestionIndex === 0}
                                onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                                className="px-6 py-3 rounded border border-white/10 text-sm font-bold uppercase tracking-wider disabled:opacity-30 hover:bg-white/5"
                            >
                                Prev
                            </button>
                            <button
                                disabled={currentQuestionIndex === examQuestions.length - 1}
                                onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                                className="px-6 py-3 rounded border border-white text-white text-sm font-bold uppercase tracking-wider disabled:opacity-30 hover:bg-white hover:text-black transition-colors"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
