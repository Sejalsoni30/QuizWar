"use client";
/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, react/no-unescaped-entities */

import { useAuth } from "@/lib/contexts/AuthContext";
import { useQuizStore } from "@/store/useQuizStore";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Timer from "@/components/ui/Timer";
import { AlertCircle, ChevronLeft, ChevronRight, Flag, MonitorOff, Send, Target } from "lucide-react";

// Mock Question Schema
interface Question {
    id: string;
    text: string;
    type: "mcq" | "multi" | "numerical";
    options?: string[];
    correctAnswer: string;
    topic: string;
}

const mockQuestions: Question[] = [
    { id: "q1", text: "What is the Virtual DOM in React?", type: "mcq", options: ["A complete copy of the actual DOM", "A lightweight Javascript representation of the DOM", "A CSS rendering engine", "A Next.js proprietary feature"], correctAnswer: "A lightweight Javascript representation of the DOM", topic: "React" },
    { id: "q2", text: "Which hook is used to handle side effects?", type: "mcq", options: ["useState", "useRef", "useEffect", "useMemo"], correctAnswer: "useEffect", topic: "React" },
    { id: "q3", text: "Zustand is primarily used for:", type: "mcq", options: ["Routing", "State Management", "Animations", "Database"], correctAnswer: "State Management", topic: "Zustand" },
    { id: "q4", text: "Tailwind CSS uses what approach to styling?", type: "mcq", options: ["BEM", "CSS-in-JS", "Utility-first", "SASS modules"], correctAnswer: "Utility-first", topic: "CSS" }
];

export default function QuizInterface() {
    const { user } = useAuth();
    const router = useRouter();
    const params = useParams();

    // Zustand Store
    const { currentQuestionIndex, answers, setAnswer, nextQuestion, resetQuiz, isExamMode, setExamMode, incrementViolations, violations } = useQuizStore();

    const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
    const [showWarningModal, setShowWarningModal] = useState(false);
    const [warningMessage, setWarningMessage] = useState("");
    const [timeLeft, setTimeLeft] = useState(15 * 60); // Match Timer initialMinutes

    const currentQ = mockQuestions[currentQuestionIndex];
    const isPressureMode = timeLeft <= 60 && timeLeft > 0;
    const isShaking = timeLeft <= 10 && timeLeft > 0;

    // Audio Context for Pressure Mode Heartbeat
    useEffect(() => {
        if (!isPressureMode) return;

        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext) return;

        const audioCtx = new AudioContext();

        const playHeartbeat = () => {
            if (audioCtx.state === 'suspended') audioCtx.resume();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.type = 'sine';
            osc.frequency.setValueAtTime(40, audioCtx.currentTime); // Low thump
            osc.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 0.3);

            gain.gain.setValueAtTime(1, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);

            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + 0.3);
        };

        const intervalMs = timeLeft <= 10 ? 400 : 1000;
        const intervalId = setInterval(playHeartbeat, intervalMs);

        return () => {
            clearInterval(intervalId);
            audioCtx.close().catch(() => { });
        };
    }, [isPressureMode, timeLeft <= 10]);

    // Exam Mode: Tab switch detection
    useEffect(() => {
        if (!isExamMode) return;

        const handleVisibilityChange = () => {
            if (document.hidden) {
                incrementViolations();
                setWarningMessage("Tab switching is strictly prohibited during Exam Mode.");
                setShowWarningModal(true);
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
    }, [isExamMode, incrementViolations]);

    // Exam Mode: Auto Submit on violations
    useEffect(() => {
        if (violations >= 2 && isExamMode) {
            alert("Exam automatically submitted due to multiple violations.");
            handleSubmit();
        }
    }, [violations, isExamMode]);

    // Initialize Exam Mode based on URL parameter (Mock logic for now)
    useEffect(() => {
        if (params.id === 'mock2') { // Mocking the exam ID
            setExamMode(true);
            // Attempt fullscreen
            document.documentElement.requestFullscreen().catch((err) => {
                console.warn("Fullscreen permission denied or unsupported");
            });
        } else {
            setExamMode(false);
        }
    }, [params.id, setExamMode]);


    const handleOptionSelect = (opt: string) => {
        setAnswer(currentQ.id, opt);
    };

    const toggleReview = () => {
        setMarkedForReview(prev => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }));
    };

    const handleNext = () => {
        if (currentQuestionIndex < mockQuestions.length - 1) {
            nextQuestion();
        }
    };

    const handleSubmit = () => {
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => { });
        }

        let correctCount = 0;
        const mappedAnswers = mockQuestions.map(q => {
            const userAnswer = answers[q.id];
            const isCorrect = userAnswer === q.correctAnswer;
            if (isCorrect) correctCount++;
            return {
                q: q.text,
                correct: isCorrect,
                topic: q.topic
            };
        });

        const accuracy = Math.round((correctCount / mockQuestions.length) * 100);
        const totalXp = correctCount * 50 + (isExamMode ? 100 : 0);

        useQuizStore.getState().setLastResult({
            score: correctCount,
            totalXp,
            timeSpent: "14:20", // Mock duration representation
            accuracy,
            answers: mappedAnswers
        });

        resetQuiz();
        router.push(`/analytics`);
    };

    if (!user) return null; // Wait for auth middleware

    return (
        <motion.div
            animate={isShaking ? { x: [-3, 3, -3, 3, 0], y: [-1, 1, -1, 1, 0], transition: { repeat: Infinity, duration: 0.1 } } : {}}
            className={`flex flex-col h-[calc(100vh-4rem)] bg-background overflow-hidden relative transition-colors duration-1000 ${isPressureMode ? "bg-red-950/10" : ""}`}
        >

            {/* Pressure Mode Overlay */}
            <AnimatePresence>
                {isPressureMode && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0.1, 0.4, 0.1], transition: { repeat: Infinity, duration: timeLeft <= 10 ? 0.4 : 1 } }}
                        exit={{ opacity: 0 }}
                        className="pointer-events-none absolute inset-0 z-40 bg-[radial-gradient(circle,transparent_40%,rgba(220,38,38,0.4)_100%)]"
                    />
                )}
            </AnimatePresence>

            {/* Warning Modal (Exam Mode) */}
            <AnimatePresence>
                {showWarningModal && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
                            className="bg-destructive/10 border border-destructive p-8 rounded-3xl max-w-md text-center shadow-2xl shadow-destructive/20"
                        >
                            <MonitorOff className="w-16 h-16 text-destructive mx-auto mb-4 animate-bounce" />
                            <h2 className="text-2xl font-bold text-white mb-2">Warning Recorded</h2>
                            <p className="text-muted-foreground mb-6">{warningMessage}</p>
                            <p className="text-sm font-bold text-destructive mb-8">
                                Violation {violations} of 2. One more will auto-submit!
                            </p>
                            <button
                                onClick={() => setShowWarningModal(false)}
                                className="w-full py-3 bg-destructive text-white rounded-xl font-bold hover:bg-destructive/90"
                            >
                                Acknowledge & Return
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            <header className={`h-16 border-b border-white/10 px-6 flex items-center justify-between transition-colors duration-1000 ${isPressureMode ? "bg-red-950/40" : "bg-secondary/20"}`}>
                <h1 className={`font-bold text-lg ${isPressureMode ? "text-red-400" : ""}`}>{isExamMode ? "Exam: Midterm" : "Practice: React"}</h1>
                <Timer initialMinutes={15} onTimeUp={handleSubmit} isExam={isExamMode} onTick={setTimeLeft} />
                <button
                    onClick={handleSubmit}
                    className="px-4 py-2 bg-primary hover:bg-primary/90 text-white font-medium rounded-lg flex items-center gap-2"
                >
                    <Send className="w-4 h-4" /> Submit
                </button>
            </header>

            {/* Main Content Area */}
            <div className="flex-1 flex overflow-hidden">

                {/* Left Side: Question Area */}
                <div className="flex-1 p-8 overflow-y-auto">
                    <motion.div
                        key={currentQ.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="max-w-3xl mx-auto"
                    >
                        <div className="mb-8 flex justify-between items-center">
                            <span className="text-sm font-bold text-primary bg-primary/10 px-3 py-1 rounded-full uppercase tracking-wider border border-primary/20">
                                Question {currentQuestionIndex + 1}
                            </span>
                            <button
                                onClick={toggleReview}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${markedForReview[currentQ.id]
                                    ? "bg-yellow-500/20 text-yellow-500 border-yellow-500/50"
                                    : "bg-secondary text-muted-foreground border-white/5 hover:text-white"
                                    }`}
                            >
                                <Flag className="w-4 h-4" />
                                {markedForReview[currentQ.id] ? "Marked for Review" : "Mark for Review"}
                            </button>
                        </div>

                        <h2 className="text-2xl md:text-3xl font-semibold mb-10 leading-tight">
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
                                        className={`w-full text-left p-5 rounded-2xl border transition-all flex items-center gap-4 group ${isSelected
                                            ? "bg-primary/20 border-primary shadow-[0_0_15px_rgba(124,58,237,0.2)]"
                                            : "bg-secondary/30 border-white/5 hover:border-white/20 hover:bg-secondary/50"
                                            }`}
                                    >
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${isSelected ? "bg-primary text-white" : "bg-white/10 text-muted-foreground group-hover:bg-white/20 group-hover:text-white"
                                            }`}>
                                            {String.fromCharCode(65 + i)}
                                        </div>
                                        <span className={`text-lg ${isSelected ? "text-white" : "text-muted-foreground group-hover:text-white"}`}>
                                            {opt}
                                        </span>
                                    </button>
                                )
                            })}
                        </div>

                        {/* Navigation Footer */}
                        <div className="mt-12 flex justify-between items-center border-t border-white/10 pt-6">
                            <button
                                disabled={currentQuestionIndex === 0}
                                onClick={() => useQuizStore.setState({ currentQuestionIndex: currentQuestionIndex - 1 })}
                                className="px-6 py-3 rounded-xl border border-white/10 flex items-center gap-2 font-medium disabled:opacity-50 hover:bg-white/5 transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5" /> Previous
                            </button>
                            <button
                                disabled={currentQuestionIndex === mockQuestions.length - 1}
                                onClick={handleNext}
                                className="px-6 py-3 rounded-xl bg-white text-black flex items-center gap-2 font-bold disabled:opacity-50 hover:bg-gray-200 transition-colors"
                            >
                                Next <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </motion.div>
                </div>

                {/* Right Side: Question Palette */}
                <div className="w-80 border-l border-white/10 bg-secondary/10 p-6 flex flex-col">
                    <h3 className="font-bold mb-4 flex items-center gap-2">
                        <Target className="w-5 h-5 text-primary" /> Question Palette
                    </h3>

                    <div className="grid grid-cols-5 gap-3">
                        {mockQuestions.map((q, idx) => {
                            const isAnswered = !!answers[q.id];
                            const isReview = markedForReview[q.id];
                            const isCurrent = currentQuestionIndex === idx;

                            let bgColor = "bg-secondary border-white/5 text-muted-foreground"; // Default
                            if (isAnswered) bgColor = "bg-primary text-white border-primary/50 shadow-[0_0_10px_rgba(124,58,237,0.3)]";
                            if (isReview) bgColor = "bg-yellow-500/20 text-yellow-500 border-yellow-500/50";
                            if (isCurrent) bgColor += " ring-2 ring-white ring-offset-2 ring-offset-background";

                            return (
                                <button
                                    key={q.id}
                                    onClick={() => useQuizStore.setState({ currentQuestionIndex: idx })}
                                    className={`aspect-square rounded-lg flex items-center justify-center font-bold text-sm border transition-all ${bgColor}`}
                                >
                                    {idx + 1}
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-auto space-y-3 pt-6 border-t border-white/10">
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <div className="w-4 h-4 rounded bg-primary border-primary/50" /> Answered
                        </div>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <div className="w-4 h-4 rounded bg-yellow-500/20 border border-yellow-500/50" /> Marked for Review
                        </div>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <div className="w-4 h-4 rounded bg-secondary border border-white/5" /> Unanswered
                        </div>
                    </div>
                </div>

            </div>
        </motion.div>
    );
}
