"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BrainCircuit, LogIn, LogOut, Trophy, User } from "lucide-react";
import { useAuth } from "@/lib/contexts/AuthContext";
import { auth } from "@/lib/firebase/config";
import { signOut } from "firebase/auth";
import { usePathname } from "next/navigation";

export default function Navbar() {
    const { user, profile } = useAuth();
    const pathname = usePathname();

    const handleSignOut = async () => {
        await signOut(auth);
    };

    if (pathname?.startsWith("/exam/live")) return null;


    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/50 backdrop-blur-xl"
        >
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity">
                    <BrainCircuit className="w-6 h-6" />
                    <span className="font-bold text-xl tracking-tight text-white">QuizWar</span>
                </Link>

                <div className="hidden md:flex items-center gap-6">
                    <Link href="/leaderboard" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors flex items-center gap-2">
                        <Trophy className="w-4 h-4" />
                        Leaderboard
                    </Link>
                    <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors">
                        Dashboard
                    </Link>
                    <Link href="/exam" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
                        Exam Mode
                    </Link>
                    {user && (
                        <Link href="/admin" className="text-sm font-bold bg-primary/20 text-primary px-3 py-1 rounded-full hover:bg-primary hover:text-white transition-all">
                            Admin Portal
                        </Link>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    {user ? (
                        <div className="flex items-center gap-4">
                            <div className="hidden md:flex flex-col items-end">
                                <span className="text-sm font-semibold">{profile?.displayName}</span>
                                <span className="text-xs text-primary font-medium">Lvl {profile?.level} • {profile?.xp} XP</span>
                            </div>
                            <button
                                onClick={handleSignOut}
                                className="flex items-center gap-2 text-sm font-medium bg-white/5 hover:bg-destructive/20 hover:text-destructive hover:border-destructive/50 px-4 py-2 rounded-full transition-all text-white border border-white/10"
                            >
                                <LogOut className="w-4 h-4" />
                                Sign Out
                            </button>
                        </div>
                    ) : (
                        <Link href="/auth" className="flex items-center gap-2 text-sm font-medium bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full transition-all text-white border border-white/10">
                            <LogIn className="w-4 h-4" />
                            Sign In
                        </Link>
                    )}
                </div>
            </div>
        </motion.nav>
    );
}
