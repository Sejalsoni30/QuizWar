"use client";

import { motion } from "framer-motion";
import { Users, Swords, ArrowRight, Plus, Loader2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/contexts/AuthContext";
import { rtdb } from "@/lib/firebase/config";
import { ref, set, get } from "firebase/database";

export default function BattleLobbyPage() {
    const [joinCode, setJoinCode] = useState("");
    const [joining, setJoining] = useState(false);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();
    const { user, profile } = useAuth();

    // Generate a 6-char alphanumeric room code
    const generateCode = () =>
        Math.random().toString(36).substring(2, 8).toUpperCase();

    const handleCreate = async () => {
        if (!user || !profile) {
            router.push("/auth");
            return;
        }
        setCreating(true);
        setError("");
        try {
            let code = generateCode();
            // Ensure code is unique
            let snap = await get(ref(rtdb, `battles/${code}`));
            while (snap.exists()) {
                code = generateCode();
                snap = await get(ref(rtdb, `battles/${code}`));
            }

            // Fetch quizzes to pick from
            const quizSnap = await get(ref(rtdb, "quizzes"));
            let firstQuizId = null;
            let firstQuiz = null;
            if (quizSnap.exists()) {
                const entries = Object.entries(quizSnap.val()) as [string, { title: string; questions: unknown[] }][];
                if (entries.length > 0) {
                    [firstQuizId, firstQuiz] = entries[0];
                }
            }

            // Create the room in RTDB
            await set(ref(rtdb, `battles/${code}`), {
                code,
                hostId: user.uid,
                hostName: profile.displayName,
                status: "lobby",          // lobby | countdown | active | finished
                currentQuestion: 0,
                quizId: firstQuizId,
                quizTitle: firstQuiz?.title ?? "Quick Battle Quiz",
                createdAt: Date.now(),
                players: {
                    [user.uid]: {
                        name: profile.displayName,
                        score: 0,
                        answers: {},
                        joinedAt: Date.now(),
                        isHost: true,
                    },
                },
            });

            router.push(`/battle/${code}?host=true`);
        } catch (err) {
            console.error(err);
            setError("Failed to create room. Please try again.");
        } finally {
            setCreating(false);
        }
    };

    const handleJoin = async (e: React.FormEvent) => {
        e.preventDefault();
        const code = joinCode.trim().toUpperCase();
        if (code.length < 4) return;

        setJoining(true);
        setError("");
        try {
            const snap = await get(ref(rtdb, `battles/${code}`));
            if (!snap.exists()) {
                setError("Room not found. Check the code and try again.");
                return;
            }
            const room = snap.val();
            if (room.status === "finished") {
                setError("This battle has already ended.");
                return;
            }
            router.push(`/battle/${code}`);
        } catch {
            setError("Connection error. Please try again.");
        } finally {
            setJoining(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-5xl">
                {/* Hero */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 text-primary px-4 py-2 rounded-full text-sm font-bold mb-6 uppercase tracking-widest">
                        <Swords className="w-4 h-4" /> Live Multiplayer Battle
                    </div>
                    <h1 className="text-5xl md:text-6xl font-black mb-4">
                        Battle{" "}
                        <span className="bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                            Arena
                        </span>
                    </h1>
                    <p className="text-xl text-muted-foreground max-w-lg mx-auto">
                        Create a private room or join your friends. Compete in real-time with live leaderboards after every question.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* CREATE ROOM */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="p-10 rounded-3xl bg-gradient-to-br from-primary/20 to-purple-900/30 border border-primary/30 backdrop-blur-xl flex flex-col items-center text-center relative overflow-hidden group"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(124,58,237,0.3)] group-hover:scale-110 transition-transform">
                            <Swords className="w-10 h-10 text-primary" />
                        </div>
                        <h2 className="text-3xl font-black mb-3">Host a Battle</h2>
                        <p className="text-muted-foreground mb-8 leading-relaxed">
                            Create a private lobby with a unique 6-letter code. Share it with friends and control the quiz as the host.
                        </p>
                        <ul className="text-sm text-muted-foreground text-left w-full space-y-2 mb-8">
                            {["✅ Auto-selects quiz from your library", "✅ Real-time score dashboard for host", "✅ Leaderboard after every question", "✅ Start game when players join"].map(f => (
                                <li key={f} className="font-medium">{f}</li>
                            ))}
                        </ul>
                        <button
                            onClick={handleCreate}
                            disabled={creating}
                            className="w-full px-8 py-4 bg-primary text-white font-black rounded-2xl hover:bg-primary/90 transition-all flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(124,58,237,0.4)] hover:shadow-[0_0_50px_rgba(124,58,237,0.6)] hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed text-lg"
                        >
                            {creating ? (
                                <><Loader2 className="w-5 h-5 animate-spin" /> Creating Room...</>
                            ) : (
                                <><Plus className="w-5 h-5" /> Create Room</>
                            )}
                        </button>
                    </motion.div>

                    {/* JOIN ROOM */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 }}
                        className="p-10 rounded-3xl bg-gradient-to-br from-blue-900/30 to-cyan-900/20 border border-blue-500/30 backdrop-blur-xl flex flex-col items-center text-center relative overflow-hidden group"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="w-20 h-20 rounded-2xl bg-blue-500/20 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(59,130,246,0.3)] group-hover:scale-110 transition-transform">
                            <Users className="w-10 h-10 text-blue-400" />
                        </div>
                        <h2 className="text-3xl font-black mb-3">Join a Battle</h2>
                        <p className="text-muted-foreground mb-8 leading-relaxed">
                            Have a room code? Enter it below to join your friend&apos;s lobby instantly.
                        </p>

                        <form onSubmit={handleJoin} className="w-full flex flex-col gap-4">
                            <input
                                type="text"
                                placeholder="ENTER CODE (e.g. X7K9A2)"
                                value={joinCode}
                                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                                maxLength={6}
                                className="w-full px-6 py-5 rounded-2xl bg-background border border-white/10 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 outline-none text-center text-2xl font-black tracking-[0.3em] uppercase transition-all shadow-inner"
                            />
                            <button
                                type="submit"
                                disabled={joinCode.length < 4 || joining}
                                className="w-full px-8 py-4 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 shadow-[0_0_20px_rgba(59,130,246,0.3)] text-lg"
                            >
                                {joining ? (
                                    <><Loader2 className="w-5 h-5 animate-spin" /> Finding Room...</>
                                ) : (
                                    <>Join Room <ArrowRight className="w-5 h-5" /></>
                                )}
                            </button>
                        </form>

                        {error && (
                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-4 text-sm text-red-400 font-medium bg-red-500/10 border border-red-500/20 px-4 py-2 rounded-xl w-full text-center"
                            >
                                ⚠️ {error}
                            </motion.p>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
