"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
    Users, Swords, Play, Copy, Check, Crown, Shield,
    Trophy, Clock, Zap, AlertTriangle, CheckCircle2, XCircle, Loader2
} from "lucide-react";
import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/contexts/AuthContext";
import { rtdb } from "@/lib/firebase/config";
import { ref, onValue, set, update, get, off } from "firebase/database";

// ── Types ──────────────────────────────────────────────────────────────────
interface Player {
    name: string;
    score: number;
    answers: Record<string, number>; // questionIndex -> optionIndex
    joinedAt: number;
    isHost?: boolean;
    lastAnswered?: number;
}

interface Question {
    text: string;
    options: string[];
    correctOption: number;
    points?: number;
}

interface BattleRoom {
    code: string;
    hostId: string;
    hostName: string;
    status: "lobby" | "countdown" | "active" | "reviewing" | "finished";
    currentQuestion: number;
    quizId: string | null;
    quizTitle: string;
    createdAt: number;
    players: Record<string, Player>;
    questions?: Question[];
    questionTimer?: number;
    revealAnswer?: boolean;
}

const QUESTION_TIME = 20; // seconds per question
const POINTS_CORRECT = 100;

// ── Default questions (used when no quiz in DB) ───────────────────────────
const DEFAULT_QUESTIONS: Question[] = [
    { text: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Tech Machine Learning", "Home Tool Markup Language", "Hyperlink Text Mode Language"], correctOption: 0, points: POINTS_CORRECT },
    { text: "Which company created React?", options: ["Google", "Microsoft", "Meta (Facebook)", "Twitter"], correctOption: 2, points: POINTS_CORRECT },
    { text: "What keyword declares a variable in modern JavaScript?", options: ["var", "let / const", "def", "dim"], correctOption: 1, points: POINTS_CORRECT },
    { text: "What does CSS stand for?", options: ["Creative Style Sheets", "Cascading Style Sheets", "Computer Style System", "Colorful Site Styling"], correctOption: 1, points: POINTS_CORRECT },
    { text: "Which of these is a NoSQL database?", options: ["PostgreSQL", "MySQL", "MongoDB", "SQLite"], correctOption: 2, points: POINTS_CORRECT },
];

export default function BattleRoomPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { user, profile } = useAuth();

    const roomCode = (params.id as string).toUpperCase();
    const isHostParam = searchParams.get("host") === "true";

    const [room, setRoom] = useState<BattleRoom | null>(null);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [answered, setAnswered] = useState(false);
    const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
    const [countdown, setCountdown] = useState(5);
    const [showLeaderboard, setShowLeaderboard] = useState(false);
    const [joined, setJoined] = useState(false);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const notFoundRef = useRef(false);

    const myUid = user?.uid ?? `guest_${Math.random().toString(36).slice(2, 8)}`;
    const myName = profile?.displayName ?? "Guest";
    const isHost = room ? room.hostId === user?.uid : isHostParam;

    // ── Join room ──────────────────────────────────────────────────────────
    const joinRoom = useCallback(async () => {
        if (joined) return;
        setJoined(true);
        const playerRef = ref(rtdb, `battles/${roomCode}/players/${myUid}`);
        const snap = await get(playerRef);
        if (!snap.exists()) {
            await set(playerRef, {
                name: myName,
                score: 0,
                answers: {},
                joinedAt: Date.now(),
                isHost: false,
            });
        }
    }, [joined, roomCode, myUid, myName]);

    // ── Subscribe to room ──────────────────────────────────────────────────
    useEffect(() => {
        const roomRef = ref(rtdb, `battles/${roomCode}`);
        const unsub = onValue(roomRef, async (snap) => {
            if (!snap.exists()) {
                notFoundRef.current = true;
                setLoading(false);
                return;
            }
            const data = snap.val() as BattleRoom;

            // Load questions from quiz if missing
            if (!data.questions) {
                let questions = DEFAULT_QUESTIONS;
                if (data.quizId) {
                    const qSnap = await get(ref(rtdb, `quizzes/${data.quizId}`));
                    if (qSnap.exists()) {
                        const quiz = qSnap.val();
                        if (quiz.questions && quiz.questions.length > 0) {
                            questions = quiz.questions;
                        }
                    }
                }
                data.questions = questions;
                if (isHost) {
                    await update(ref(rtdb, `battles/${roomCode}`), { questions });
                }
            }

            setRoom(data);
            setLoading(false);

            // Reset per-question state when question changes
            if (data.status === "active") {
                setAnswered(prev => {
                    const myAnswers = data.players?.[myUid]?.answers ?? {};
                    return String(data.currentQuestion) in myAnswers;
                });
                setSelectedAnswer(prev => {
                    const myAnswers = data.players?.[myUid]?.answers ?? {};
                    return myAnswers[data.currentQuestion] ?? null;
                });
                setShowLeaderboard(false);
            }
            if (data.status === "reviewing") {
                setShowLeaderboard(true);
            }
        });

        return () => off(roomRef, "value", unsub);
    }, [roomCode, isHost, myUid]);

    // ── Join room on mount ─────────────────────────────────────────────────
    useEffect(() => {
        if (!loading && room && !notFoundRef.current) {
            joinRoom();
        }
    }, [loading, room, joinRoom]);

    // ── Countdown effect (host only) ───────────────────────────────────────
    useEffect(() => {
        if (!isHost || room?.status !== "countdown") return;
        if (countdown <= 0) {
            update(ref(rtdb, `battles/${roomCode}`), {
                status: "active",
                currentQuestion: 0,
                questionTimer: Date.now(),
            });
            return;
        }
        const t = setTimeout(() => setCountdown(c => c - 1), 1000);
        return () => clearTimeout(t);
    }, [countdown, room?.status, isHost, roomCode]);

    // ── Question timer ─────────────────────────────────────────────────────
    useEffect(() => {
        if (room?.status !== "active") return;
        if (timerRef.current) clearInterval(timerRef.current);
        setTimeLeft(QUESTION_TIME);

        timerRef.current = setInterval(() => {
            setTimeLeft(t => {
                if (t <= 1) {
                    clearInterval(timerRef.current!);
                    if (isHost) autoAdvance();
                    return 0;
                }
                return t - 1;
            });
        }, 1000);
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [room?.currentQuestion, room?.status]);

    const autoAdvance = async () => {
        if (!room) return;
        const qs = room.questions ?? [];
        if (room.currentQuestion < qs.length - 1) {
            // Show review for 4 seconds then next question
            await update(ref(rtdb, `battles/${roomCode}`), { status: "reviewing" });
            setTimeout(async () => {
                await update(ref(rtdb, `battles/${roomCode}`), {
                    status: "active",
                    currentQuestion: (room.currentQuestion ?? 0) + 1,
                    questionTimer: Date.now(),
                });
            }, 4000);
        } else {
            await update(ref(rtdb, `battles/${roomCode}`), { status: "finished" });
        }
    };

    // ── Actions ───────────────────────────────────────────────────────────
    const startGame = async () => {
        setCountdown(5);
        await update(ref(rtdb, `battles/${roomCode}`), { status: "countdown" });
    };

    const submitAnswer = async (optionIdx: number) => {
        if (answered || !room) return;
        setSelectedAnswer(optionIdx);
        setAnswered(true);

        const q = room.questions?.[room.currentQuestion];
        if (!q) return;

        const isCorrect = optionIdx === q.correctOption;
        const bonus = Math.round((timeLeft / QUESTION_TIME) * (q.points ?? POINTS_CORRECT));
        const earned = isCorrect ? bonus : 0;
        const currentScore = room.players?.[myUid]?.score ?? 0;

        await update(ref(rtdb, `battles/${roomCode}/players/${myUid}`), {
            score: currentScore + earned,
            [`answers/${room.currentQuestion}`]: optionIdx,
            lastAnswered: Date.now(),
        });
    };

    const copyCode = () => {
        navigator.clipboard.writeText(roomCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // ── Helpers ───────────────────────────────────────────────────────────
    const getSortedPlayers = () => {
        if (!room?.players) return [];
        return Object.entries(room.players)
            .map(([uid, p]) => ({ uid, ...p }))
            .sort((a, b) => b.score - a.score);
    };

    const getAnswerCount = () => {
        if (!room?.players) return 0;
        return Object.values(room.players).filter(
            p => p.answers && String(room.currentQuestion) in p.answers
        ).length;
    };

    // ── Render ────────────────────────────────────────────────────────────
    if (loading) {
        return (
            <div className="h-[calc(100vh-4rem)] flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
        );
    }

    if (notFoundRef.current || !room) {
        return (
            <div className="h-[calc(100vh-4rem)] flex flex-col items-center justify-center text-center px-4">
                <AlertTriangle className="w-16 h-16 text-destructive mb-4" />
                <h2 className="text-3xl font-black mb-2">Room Not Found</h2>
                <p className="text-muted-foreground mb-6">The room code <code className="text-primary font-mono">{roomCode}</code> doesn't exist or has expired.</p>
                <button onClick={() => router.push("/battle")} className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors">
                    Back to Lobby
                </button>
            </div>
        );
    }

    const players = getSortedPlayers();
    const currentQ = room.questions?.[room.currentQuestion];
    const totalQ = room.questions?.length ?? 0;
    const myRank = players.findIndex(p => p.uid === myUid) + 1;
    const myScore = room.players?.[myUid]?.score ?? 0;

    return (
        <div className="min-h-[calc(100vh-4rem)] flex flex-col">

            {/* ── HEADER ─────────────────────────────────────────────────── */}
            <div className="sticky top-16 z-20 flex items-center justify-between px-6 py-4 bg-background/80 backdrop-blur-xl border-b border-white/5">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Swords className="w-5 h-5 text-primary" />
                        <span className="font-black text-lg">{room.quizTitle}</span>
                    </div>
                    <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full border ${room.status === "lobby" ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" :
                            room.status === "active" ? "bg-green-500/20 text-green-400 border-green-500/30" :
                                room.status === "finished" ? "bg-red-500/20 text-red-400 border-red-500/30" :
                                    "bg-primary/20 text-primary border-primary/30"
                        }`}>
                        {room.status === "lobby" ? "Waiting" : room.status === "active" ? "🔴 Live" : room.status === "reviewing" ? "Review" : room.status === "finished" ? "Ended" : room.status}
                    </span>
                </div>

                <div className="flex items-center gap-3">
                    {isHost && (
                        <div className="flex items-center gap-1 text-xs font-bold text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1.5 rounded-full">
                            <Crown className="w-3.5 h-3.5" /> Host
                        </div>
                    )}
                    <button onClick={copyCode} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors font-mono font-bold tracking-widest text-primary text-sm">
                        {roomCode} {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    {isHost && room.status === "lobby" && (
                        <button
                            onClick={startGame}
                            disabled={players.length < 1}
                            className="px-6 py-2 rounded-xl bg-primary text-white font-black text-sm flex items-center gap-2 shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:bg-primary/90 transition-all disabled:opacity-50"
                        >
                            <Play className="w-4 h-4" /> Start Battle
                        </button>
                    )}
                </div>
            </div>

            {/* ── MAIN AREA ──────────────────────────────────────────────── */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 min-h-0">

                {/* LEFT: Quiz / Lobby / Results ─────────────────────────── */}
                <div className="lg:col-span-3 p-6 flex flex-col relative">

                    {/* COUNTDOWN OVERLAY */}
                    <AnimatePresence>
                        {room.status === "countdown" && (
                            <motion.div
                                className="absolute inset-0 z-30 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center"
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            >
                                <p className="text-white/60 uppercase tracking-widest font-bold mb-6 text-lg">Get Ready!</p>
                                <motion.div
                                    key={countdown}
                                    initial={{ scale: 0.3, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 1.5, opacity: 0 }}
                                    className="text-9xl font-black text-primary drop-shadow-[0_0_60px_rgba(124,58,237,0.8)]"
                                >
                                    {countdown}
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* ── LOBBY ──────────────────────────────────────────── */}
                    {room.status === "lobby" && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex-1 flex flex-col items-center justify-center text-center gap-6"
                        >
                            <div className="p-8 bg-primary/10 rounded-3xl border border-primary/20">
                                <p className="text-sm text-muted-foreground mb-2 uppercase tracking-widest font-bold">Room Code</p>
                                <div className="text-6xl font-black tracking-[0.3em] text-primary font-mono">{roomCode}</div>
                                <p className="text-muted-foreground mt-2 text-sm">Share this code with friends to join</p>
                                <button onClick={copyCode} className="mt-4 flex items-center gap-2 mx-auto px-4 py-2 bg-primary/20 rounded-xl text-sm font-bold text-primary hover:bg-primary/30 transition-colors">
                                    {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Code</>}
                                </button>
                            </div>

                            <div className="flex items-center gap-3 text-muted-foreground">
                                <Users className="w-5 h-5" />
                                <span className="font-medium">{players.length} player{players.length !== 1 ? "s" : ""} in lobby</span>
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                                </span>
                            </div>

                            {isHost ? (
                                <div className="text-center">
                                    <p className="text-muted-foreground mb-4">You are the host. Start when everyone is ready.</p>
                                    <button
                                        onClick={startGame}
                                        className="px-12 py-4 bg-primary text-white font-black text-xl rounded-2xl shadow-[0_0_40px_rgba(124,58,237,0.5)] hover:scale-105 transition-transform flex items-center gap-3 mx-auto"
                                    >
                                        <Play className="w-6 h-6" /> Start Battle Now
                                    </button>
                                </div>
                            ) : (
                                <p className="text-muted-foreground animate-pulse">Waiting for the host to start the battle...</p>
                            )}
                        </motion.div>
                    )}

                    {/* ── ACTIVE QUESTION ────────────────────────────────── */}
                    {(room.status === "active" || room.status === "reviewing") && currentQ && (
                        <div className="flex-1 flex flex-col">
                            {/* Progress & Timer */}
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <span className="text-sm font-black uppercase tracking-widest text-primary">
                                        Question {(room.currentQuestion ?? 0) + 1} / {totalQ}
                                    </span>
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                        <Users className="w-3.5 h-3.5" />
                                        {getAnswerCount()}/{players.length} answered
                                    </div>
                                </div>
                                {room.status === "active" && (
                                    <div className={`flex items-center gap-2 font-black text-2xl ${timeLeft <= 5 ? "text-red-500 animate-pulse" : "text-white"}`}>
                                        <Clock className="w-5 h-5" />
                                        {timeLeft}s
                                    </div>
                                )}
                            </div>

                            {/* Timer bar */}
                            {room.status === "active" && (
                                <div className="h-1.5 w-full bg-white/10 rounded-full mb-8 overflow-hidden">
                                    <motion.div
                                        className={`h-full rounded-full transition-colors ${timeLeft > 10 ? "bg-primary" : timeLeft > 5 ? "bg-yellow-500" : "bg-red-500"}`}
                                        animate={{ width: `${(timeLeft / QUESTION_TIME) * 100}%` }}
                                        transition={{ duration: 0.5 }}
                                    />
                                </div>
                            )}

                            {/* Question */}
                            <h2 className="text-2xl md:text-3xl font-black mb-8 leading-tight">{currentQ.text}</h2>

                            {/* Options */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                                {currentQ.options.map((opt, idx) => {
                                    const isSelected = selectedAnswer === idx;
                                    const isCorrect = idx === currentQ.correctOption;
                                    const showResult = answered || room.status === "reviewing";

                                    let cls = "p-5 rounded-2xl border-2 flex items-center gap-4 font-bold text-left transition-all cursor-pointer ";
                                    if (showResult) {
                                        if (isCorrect) cls += "bg-green-500/20 border-green-500 text-green-300 shadow-[0_0_20px_rgba(74,222,128,0.2)]";
                                        else if (isSelected) cls += "bg-red-500/20 border-red-500 text-red-300";
                                        else cls += "bg-secondary/20 border-white/10 opacity-40";
                                    } else if (isSelected) {
                                        cls += "bg-primary/30 border-primary shadow-[0_0_20px_rgba(124,58,237,0.3)]";
                                    } else {
                                        cls += "bg-secondary/20 border-white/10 hover:bg-secondary/40 hover:border-white/20";
                                    }

                                    return (
                                        <motion.button
                                            key={idx}
                                            whileHover={!showResult ? { scale: 1.02 } : {}}
                                            whileTap={!showResult ? { scale: 0.98 } : {}}
                                            onClick={() => !answered && room.status === "active" && submitAnswer(idx)}
                                            className={cls}
                                            disabled={answered || room.status === "reviewing"}
                                        >
                                            <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-sm font-black shrink-0">
                                                {String.fromCharCode(65 + idx)}
                                            </span>
                                            <span className="flex-1">{opt}</span>
                                            {showResult && isCorrect && <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />}
                                            {showResult && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-400 shrink-0" />}
                                        </motion.button>
                                    );
                                })}
                            </div>

                            {/* Answered banner */}
                            {answered && room.status === "active" && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`mt-6 p-4 rounded-2xl text-center font-black text-lg ${selectedAnswer === currentQ.correctOption ? "bg-green-500/20 border border-green-500/30 text-green-400" : "bg-red-500/20 border border-red-500/30 text-red-400"}`}
                                >
                                    {selectedAnswer === currentQ.correctOption ? "✅ Correct! Great answer!" : "❌ Wrong answer — better luck next time!"}
                                    <p className="text-sm font-medium opacity-70 mt-1">Waiting for others to finish...</p>
                                </motion.div>
                            )}

                            {/* Review banner */}
                            {room.status === "reviewing" && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="mt-6 p-5 rounded-2xl bg-primary/10 border border-primary/30 text-center"
                                >
                                    <p className="font-black text-primary text-lg">📊 Check the leaderboard →</p>
                                    <p className="text-sm text-muted-foreground mt-1">Next question in a moment...</p>
                                </motion.div>
                            )}
                        </div>
                    )}

                    {/* ── FINISHED ───────────────────────────────────────── */}
                    {room.status === "finished" && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex-1 flex flex-col items-center justify-center text-center gap-6"
                        >
                            <div className="text-8xl mb-2">🏆</div>
                            <h2 className="text-4xl font-black">Battle Over!</h2>
                            <p className="text-muted-foreground text-lg">Your final rank: <span className="text-primary font-black text-2xl">#{myRank}</span> with <span className="text-yellow-400 font-black">{myScore.toLocaleString()} pts</span></p>
                            <div className="text-2xl font-black">{players[0]?.name} wins! 🎉</div>
                            <button onClick={() => router.push("/battle")} className="px-8 py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary/90 transition-all flex items-center gap-2 text-lg">
                                Play Again
                            </button>
                        </motion.div>
                    )}
                </div>

                {/* RIGHT: Live Leaderboard ──────────────────────────────── */}
                <div className="border-t lg:border-t-0 lg:border-l border-white/5 bg-black/20 flex flex-col">
                    <div className="p-5 border-b border-white/5">
                        <h3 className="font-black text-lg flex items-center gap-2">
                            <Trophy className="w-5 h-5 text-yellow-500" /> Live Rankings
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1">{players.length} player{players.length !== 1 ? "s" : ""}</p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                        <AnimatePresence>
                            {players.map((player, idx) => {
                                const isMe = player.uid === myUid;
                                const hasAnswered = String(room.currentQuestion) in (player.answers ?? {});
                                return (
                                    <motion.div
                                        key={player.uid}
                                        layout
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${isMe ? "bg-primary/15 border-primary/40 shadow-[0_0_15px_rgba(124,58,237,0.15)]" : "bg-secondary/20 border-white/5"}`}
                                    >
                                        {/* Rank */}
                                        <div className={`w-7 text-center font-black text-sm ${idx === 0 ? "text-yellow-500" : idx === 1 ? "text-gray-300" : idx === 2 ? "text-orange-400" : "text-muted-foreground"}`}>
                                            {idx === 0 ? <Crown className="w-4 h-4 mx-auto text-yellow-500" /> : `#${idx + 1}`}
                                        </div>

                                        {/* Player info */}
                                        <div className="flex-1 min-w-0">
                                            <p className={`font-bold text-sm truncate ${isMe ? "text-white" : "text-gray-300"}`}>
                                                {player.name} {isMe && <span className="text-primary text-xs">(You)</span>}
                                                {player.isHost && <Shield className="w-3 h-3 text-yellow-400 inline ml-1" />}
                                            </p>
                                            {room.status === "active" && (
                                                <p className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${hasAnswered ? "text-green-400" : "text-yellow-500 animate-pulse"}`}>
                                                    {hasAnswered ? "✓ Answered" : "thinking..."}
                                                </p>
                                            )}
                                        </div>

                                        {/* Score */}
                                        <div className="flex flex-col items-end">
                                            <span className={`font-black text-sm font-mono ${isMe ? "text-primary" : "text-white"}`}>
                                                {player.score.toLocaleString()}
                                            </span>
                                            {idx === 0 && room.status !== "lobby" && (
                                                <span className="text-[9px] text-yellow-500 font-bold">LEADER</span>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>

                    {/* My quick stats */}
                    <div className="p-4 border-t border-white/5 bg-primary/5">
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground font-medium">My Rank</span>
                            <span className="font-black text-primary">#{myRank}</span>
                        </div>
                        <div className="flex justify-between text-sm mt-1">
                            <span className="text-muted-foreground font-medium">My Score</span>
                            <span className="font-black text-yellow-400 flex items-center gap-1"><Zap className="w-3.5 h-3.5" />{myScore.toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
