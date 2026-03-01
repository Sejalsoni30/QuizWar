"use client";

import { motion } from "framer-motion";
import { Trophy, Flame, Crown } from "lucide-react";
import { useState } from "react";

// Mock Leaderboard Data
const leaderboard = [
    { id: 1, name: "Alex Chen", handle: "@alexc", xp: 15400, level: 42, streak: 15, isCurrentUser: false },
    { id: 2, name: "Sarah Miller", handle: "@sarahm", xp: 14200, level: 39, streak: 8, isCurrentUser: false },
    { id: 3, name: "You", handle: "@student", xp: 12100, level: 35, streak: 12, isCurrentUser: true },
    { id: 4, name: "David Kim", handle: "@dkim", xp: 11800, level: 34, streak: 5, isCurrentUser: false },
    { id: 5, name: "Emma Watson", handle: "@emmaw", xp: 10500, level: 31, streak: 20, isCurrentUser: false },
    { id: 6, name: "James Bond", handle: "@jbond", xp: 9000, level: 28, streak: 3, isCurrentUser: false },
    { id: 7, name: "Tony Stark", handle: "@ironman", xp: 8500, level: 27, streak: 2, isCurrentUser: false },
];

export default function LeaderboardPage() {
    const [activeTab, setActiveTab] = useState("Global");

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                <div>
                    <h1 className="text-4xl font-bold flex items-center gap-3 mb-2">
                        <Trophy className="w-10 h-10 text-yellow-500" /> Leaderboard
                    </h1>
                    <p className="text-muted-foreground">Compete globally and climb the ranks.</p>
                </div>

                <div className="flex bg-secondary/50 p-1 rounded-xl">
                    {["Global", "Friends", "City"].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === tab
                                ? "bg-primary text-white shadow-lg"
                                : "text-muted-foreground hover:text-white"
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Top 3 Podium */}
            <div className="flex justify-center items-end gap-2 md:gap-6 mb-16 pt-10">

                {/* 2nd Place */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    className="flex flex-col items-center flex-1 max-w-[200px]"
                >
                    <div className="mb-4 relative">
                        <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-secondary/80 border-4 border-gray-400 flex items-center justify-center text-xl font-bold">SM</div>
                        <div className="absolute -bottom-2 -right-2 bg-gray-400 text-black text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">2</div>
                    </div>
                    <p className="font-bold truncate w-full text-center">{leaderboard[1].name}</p>
                    <p className="text-sm text-primary font-bold">{leaderboard[1].xp} XP</p>
                    <div className="w-full h-32 bg-gradient-to-t from-gray-400/20 to-transparent mt-4 rounded-t-xl border-t border-gray-400/50" />
                </motion.div>

                {/* 1st Place */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                    className="flex flex-col items-center flex-1 max-w-[220px] z-10"
                >
                    <Crown className="w-8 h-8 text-yellow-500 mb-2 drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]" />
                    <div className="mb-4 relative">
                        <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-secondary/80 border-4 border-yellow-500 flex items-center justify-center text-2xl font-bold shadow-[0_0_30px_rgba(234,179,8,0.3)]">AC</div>
                        <div className="absolute -bottom-2 -right-2 bg-yellow-500 text-black text-sm font-bold w-8 h-8 rounded-full flex items-center justify-center">1</div>
                    </div>
                    <p className="font-bold text-lg text-yellow-500 truncate w-full text-center">{leaderboard[0].name}</p>
                    <p className="text-sm text-primary font-bold">{leaderboard[0].xp} XP</p>
                    <div className="w-full h-40 bg-gradient-to-t from-yellow-500/20 to-transparent mt-4 rounded-t-xl border-t border-yellow-500/50" />
                </motion.div>

                {/* 3rd Place */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                    className="flex flex-col items-center flex-1 max-w-[200px]"
                >
                    <div className="mb-4 relative">
                        <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-secondary/80 border-4 border-amber-700 flex items-center justify-center text-xl font-bold">You</div>
                        <div className="absolute -bottom-2 -right-2 bg-amber-700 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">3</div>
                    </div>
                    <p className="font-bold truncate w-full text-center">{leaderboard[2].name}</p>
                    <p className="text-sm text-primary font-bold">{leaderboard[2].xp} XP</p>
                    <div className="w-full h-24 bg-gradient-to-t from-amber-700/20 to-transparent mt-4 rounded-t-xl border-t border-amber-700/50" />
                </motion.div>

            </div>

            {/* List */}
            <div className="space-y-3">
                {leaderboard.slice(3).map((user, idx) => (
                    <motion.div
                        key={user.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + idx * 0.1 }}
                        className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${user.isCurrentUser
                            ? "bg-primary/20 border-primary shadow-[0_0_15px_rgba(124,58,237,0.2)]"
                            : "bg-secondary/30 border-white/5 hover:bg-secondary/50"
                            }`}
                    >
                        <div className="w-8 font-bold text-muted-foreground text-center">
                            {idx + 4}
                        </div>

                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold">
                            {user.name.charAt(0)}
                        </div>

                        <div className="flex-1">
                            <h4 className={`font-bold ${user.isCurrentUser && 'text-primary'}`}>{user.name}</h4>
                            <p className="text-xs text-muted-foreground">{user.handle} • Lvl {user.level}</p>
                        </div>

                        <div className="hidden sm:flex items-center gap-2 mr-6">
                            <Flame className="w-4 h-4 text-orange-500" />
                            <span className="text-sm font-bold text-orange-500">{user.streak} Days</span>
                        </div>

                        <div className="text-right">
                            <div className="font-bold">{user.xp}</div>
                            <div className="text-xs text-primary font-bold">XP</div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
