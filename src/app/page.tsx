"use client";
/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any */

import { motion, Variants } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight, Target, Users, Trophy, Play, Swords,
  Flame, LayoutGrid, Clock, BrainCircuit, TrendingUp,
  Gamepad2, Award, CheckCircle2, Share2, Star, MonitorSmartphone, BarChart3, Bot, ChevronRight, Activity
} from "lucide-react";
import { useState, useEffect } from "react";

// --- Mock Data ---
const trendingQuizzes = [
  { id: "1", title: "JEE Advanced Mock 2026", attempts: "12.5k", difficulty: "Hard", category: "JEE", color: "from-orange-500/20 to-red-500/20", border: "border-orange-500/30" },
  { id: "2", title: "React & Next.js Masterclass", attempts: "8.2k", difficulty: "Medium", category: "Coding", color: "from-blue-500/20 to-cyan-500/20", border: "border-blue-500/30" },
  { id: "3", title: "General Knowledge Olympiad", attempts: "24k", difficulty: "Easy", category: "GK", color: "from-green-500/20 to-emerald-500/20", border: "border-green-500/30" },
  { id: "4", title: "TCS NQT Quant Aptitude", attempts: "15k", difficulty: "Medium", category: "Aptitude", color: "from-purple-500/20 to-pink-500/20", border: "border-purple-500/30" }
];

const features = [
  { icon: <MonitorSmartphone className="w-8 h-8 text-primary" />, title: "Real Exam Simulator", desc: "Negative marking, anti-cheat, full-screen locks to mirror real competitive exams." },
  { icon: <Bot className="w-8 h-8 text-blue-500" />, title: "AI Personal Coach", desc: "Dynamic feedback, topic-wise weakness detection, and custom study plans." },
  { icon: <Swords className="w-8 h-8 text-destructive" />, title: "Live Multiplayer Battles", desc: "Knockout rounds, fastest-answer bonuses. Compete with friends in real-time." },
  { icon: <TrendingUp className="w-8 h-8 text-green-500" />, title: "Rank Predictor", desc: "Predict your real-world exam percentiles based on mock test accuracies." }
];

const leaderboard = [
  { rank: 1, name: "Rahul S.", points: 42500, tier: "Grandmaster" },
  { rank: 2, name: "Priya M.", points: 41200, tier: "Master" },
  { rank: 3, name: "Alex K.", points: 39800, tier: "Master" },
  { rank: 4, name: "Demo Student", points: 12500, tier: "Diamond", isMe: true },
  { rank: 5, name: "Zainab R.", points: 12100, tier: "Diamond" },
];

const steps = [
  { num: "1", title: "Choose Quiz", desc: "Select from 1000+ topics" },
  { num: "2", title: "Attempt", desc: "Face extreme pressure modes" },
  { num: "3", title: "Analyze", desc: "Get AI-driven deep insights" },
  { num: "4", title: "Improve", desc: "Watch your rank skyrocket" },
];

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const fadeLeft: Variants = {
  hidden: { opacity: 0, x: -30 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.6 } }
};

export default function Home() {
  const [liveUsers, setLiveUsers] = useState(1432);
  const [timeLeft, setTimeLeft] = useState({ hours: 14, mins: 23, secs: 59 });

  // Simulate fluctuating live users & countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveUsers(prev => prev + Math.floor(Math.random() * 11) - 5);

      setTimeLeft(prev => {
        let { hours, mins, secs } = prev;
        if (secs > 0) secs--;
        else {
          secs = 59;
          if (mins > 0) mins--;
          else {
            mins = 59;
            hours = hours > 0 ? hours - 1 : 23;
          }
        }
        return { hours, mins, secs };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center bg-background min-h-screen overflow-hidden">

      {/* 1. HERO SECTION */}
      <section className="relative w-full py-24 lg:py-40 flex flex-col items-center text-center px-4">
        {/* Animated Background Particles / Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] -z-20" />
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-primary/20 rounded-full blur-[150px] -z-10 pointer-events-none"
        />

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2 mb-8 bg-white/5 border border-white/10 px-4 py-2 rounded-full backdrop-blur-sm">
          <Activity className="w-4 h-4 text-green-500 animate-pulse" />
          <span className="text-sm font-bold"><span className="text-green-500">{liveUsers.toLocaleString()}</span> Users Online Fighting Battles</span>
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-6xl md:text-8xl font-black tracking-tighter mb-6 leading-[1.1]">
          Compete. Analyze. <br className="hidden md:block" />
          Improve. <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-500 to-blue-500">Become #1.</span>
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl md:text-2xl text-muted-foreground max-w-3xl mb-12 font-medium">
          The ultimate platform for serious aspirants. Endure extreme exam pressure, battle opponents in real-time, and let AI build your path to the top.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="flex flex-col sm:flex-row items-center gap-6">
          <Link href="/dashboard" className="px-10 py-5 bg-primary hover:bg-primary/90 text-white font-black text-lg rounded-full flex items-center gap-3 transition-transform hover:scale-105 shadow-[0_0_40px_rgba(124,58,237,0.4)]">
            Start Quiz Now <ArrowRight className="w-6 h-6" />
          </Link>
          <Link href="/dashboard" className="px-10 py-5 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-lg rounded-full flex items-center gap-3 transition-transform hover:scale-105">
            <Target className="w-6 h-6 text-yellow-500" /> Daily Challenge
          </Link>
        </motion.div>
      </section>

      {/* 2. QUICK ACTIONS STRIP */}
      <section className="w-full max-w-7xl px-4 py-12">
        <motion.div
          variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <motion.div variants={fadeUp}><ActionCard icon={<Play className="w-8 h-8 text-blue-400" />} title="Practice Quiz" desc="Topic-wise focus" bg="bg-blue-500/10 border-blue-500/20 hover:border-blue-500/50" /></motion.div>
          <motion.div variants={fadeUp}><ActionCard icon={<Clock className="w-8 h-8 text-red-400" />} title="Exam Mode" desc="Extreme pressure" bg="bg-red-500/10 border-red-500/20 hover:border-red-500/50" /></motion.div>
          <motion.div variants={fadeUp}><ActionCard icon={<Swords className="w-8 h-8 text-orange-400" />} title="Live Battle" desc="1v1 Knockouts" bg="bg-orange-500/10 border-orange-500/20 hover:border-orange-500/50" /></motion.div>
          <motion.div variants={fadeUp}><ActionCard icon={<Target className="w-8 h-8 text-green-400" />} title="Daily Challenge" desc="Win +500 XP" bg="bg-green-500/10 border-green-500/20 hover:border-green-500/50" /></motion.div>
        </motion.div>
      </section>

      {/* MAIN CONTENT GRID (Leaderboards & Quizzes) */}
      <section className="w-full max-w-7xl px-4 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">

        {/* 3. LIVE LEADERBOARD PREVIEW (Left 4 cols) */}
        <motion.div variants={fadeLeft} initial="hidden" whileInView="visible" viewport={{ once: true }} className="lg:col-span-4 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black flex items-center gap-3"><Trophy className="w-8 h-8 text-yellow-500" /> Hall of Fame</h2>
          </div>
          <div className="bg-secondary/30 border border-white/5 rounded-3xl p-6 relative overflow-hidden shadow-2xl">
            <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 3, repeat: Infinity }} className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 blur-[50px] pointer-events-none" />
            <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }} className="space-y-4 relative z-10">
              {leaderboard.map((user, idx) => (
                <motion.div variants={fadeUp} key={idx} className={`flex items-center justify-between p-3 rounded-xl transition-colors ${user.isMe ? 'bg-primary/20 border border-primary/30 shadow-[0_0_15px_rgba(124,58,237,0.2)]' : 'bg-white/5 hover:bg-white/10'}`}>
                  <div className="flex items-center gap-4">
                    <span className={`text-lg font-black ${idx === 0 ? 'text-yellow-500' : idx === 1 ? 'text-gray-300' : idx === 2 ? 'text-amber-700' : 'text-muted-foreground'}`}>
                      #{user.rank}
                    </span>
                    <div>
                      <div className="font-bold text-sm">{user.name}</div>
                      <div className="text-xs text-muted-foreground">{user.tier}</div>
                    </div>
                  </div>
                  <div className="font-black text-sm">{user.points} XP</div>
                </motion.div>
              ))}
            </motion.div>
            <Link href="/dashboard" className="block w-full text-center mt-6 text-sm font-bold text-primary hover:text-primary/80 transition-colors">View Global Rankings →</Link>
          </div>
        </motion.div>

        {/* 4. TRENDING QUIZZES (Right 8 cols) */}
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black flex items-center gap-3"><Flame className="w-8 h-8 text-orange-500" /> Trending Tests</h2>
            <Link href="/dashboard" className="text-sm font-bold text-muted-foreground hover:text-white flex items-center gap-1 transition-colors">View All <ChevronRight className="w-4 h-4" /></Link>
          </div>
          <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {trendingQuizzes.map(quiz => (
              <motion.div variants={fadeUp} whileHover={{ y: -5, scale: 1.02 }} key={quiz.id} className={`p-6 rounded-3xl bg-gradient-to-br ${quiz.color} border ${quiz.border} backdrop-blur-sm shadow-xl group cursor-pointer transition-all`}>
                <div className="flex justify-between items-start mb-4">
                  <span className="text-xs font-black uppercase tracking-wider bg-black/40 px-3 py-1 rounded-full">{quiz.category}</span>
                  <span className="text-xs font-bold text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" /> {quiz.attempts}</span>
                </div>
                <h3 className="text-xl font-bold mb-6 group-hover:text-primary transition-colors">{quiz.title}</h3>
                <div className="flex justify-between items-center">
                  <span className={`text-sm font-bold ${quiz.difficulty === 'Hard' ? 'text-destructive' : quiz.difficulty === 'Medium' ? 'text-yellow-500' : 'text-green-500'}`}>
                    {quiz.difficulty}
                  </span>
                  <button className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all transform group-hover:rotate-12">
                    <Play className="w-5 h-5 ml-1" />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* 5. PLATFORM STATS */}
      <section className="w-full border-y border-white/5 bg-black/50 backdrop-blur-md relative z-10">
        <div className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/5">
          <StatBox num="2.5M+" label="Quizzes Taken" />
          <StatBox num="150K+" label="Active Users" />
          <StatBox num="50K+" label="Curated Questions" />
          <StatBox num="120+" label="Supported Exams" />
        </div>
      </section>

      {/* 6. FEATURES SECTION (Why Choose Us) */}
      <section className="w-full max-w-7xl px-4 py-32 overflow-hidden">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-black mb-6">Built for Champions.</h2>
          <p className="text-xl text-muted-foreground">Every feature is meticulously designed to simulate real pressure, provide tactical feedback, and gamify your rigorous prep journey.</p>
        </motion.div>
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f, i) => (
            <motion.div variants={fadeUp} key={i} className="p-8 md:p-10 rounded-3xl bg-secondary/20 border border-white/5 hover:border-primary/30 transition-colors flex gap-6 group hover:bg-secondary/40">
              <div className="shrink-0 p-4 bg-black/50 rounded-2xl h-fit group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">{f.icon}</div>
              <div>
                <h3 className="text-2xl font-bold mb-3 group-hover:text-white transition-colors">{f.title}</h3>
                <p className="text-muted-foreground text-lg leading-relaxed">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* 7. HOW IT WORKS */}
      <section className="w-full py-24 bg-gradient-to-b from-transparent to-primary/5">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-black mb-16">The Path to #1</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-primary/0 via-primary/50 to-primary/0 -translate-y-1/2 -z-10" />
            {steps.map((s, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-2xl bg-black border-2 border-primary flex items-center justify-center text-2xl font-black text-primary mb-6 shadow-[0_0_30px_rgba(124,58,237,0.3)]">
                  {s.num}
                </div>
                <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                <p className="text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FINAL BOSS: DAILY CHALLENGE & CHALLENGE LINK BANNER */}
      <section className="w-full max-w-7xl px-4 py-24 grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-hidden">
        {/* Daily Challenge */}
        <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="rounded-[3rem] p-10 bg-gradient-to-br from-green-900/40 to-black border border-green-500/30 flex flex-col items-center text-center relative overflow-hidden group">
          <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -top-20 -right-20 w-64 h-64 bg-green-500/20 blur-[100px]" />
          <Target className="w-16 h-16 text-green-500 mb-6 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500" />
          <h2 className="text-4xl font-black mb-4">Daily Logic Master</h2>
          <p className="text-lg text-green-200/60 mb-8 max-w-sm">Solve today&apos;s 5 hand-picked logic puzzles to claim the reward.</p>

          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="px-6 py-4 bg-black/50 rounded-2xl border border-white/10 font-mono text-3xl font-black shadow-inner">{String(timeLeft.hours).padStart(2, '0')}</div>
            <span className="text-2xl font-bold text-green-500/50 animate-pulse">:</span>
            <div className="px-6 py-4 bg-black/50 rounded-2xl border border-white/10 font-mono text-3xl font-black shadow-inner">{String(timeLeft.mins).padStart(2, '0')}</div>
            <span className="text-2xl font-bold text-green-500/50 animate-pulse">:</span>
            <div className="px-6 py-4 bg-black/50 rounded-2xl border border-white/10 font-mono text-3xl font-black text-green-400 shadow-[0_0_15px_rgba(74,222,128,0.2)]">{String(timeLeft.secs).padStart(2, '0')}</div>
          </div>

          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full py-5 bg-green-500 text-black font-black text-xl rounded-2xl shadow-[0_0_30px_rgba(74,222,128,0.3)]">
            Play & Win +1000 XP
          </motion.button>
        </motion.div>

        {/* Challenge a Friend */}
        <motion.div initial={{ opacity: 0, x: 50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="rounded-[3rem] p-10 bg-gradient-to-br from-purple-900/40 to-black border border-primary/30 flex flex-col justify-center items-start relative overflow-hidden group">
          <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 5, repeat: Infinity, delay: 1 }} className="absolute -bottom-20 -left-20 w-64 h-64 bg-primary/20 blur-[100px]" />
          <Share2 className="w-16 h-16 text-primary mb-6 group-hover:scale-110 group-hover:-rotate-12 transition-transform duration-500" />
          <h2 className="text-4xl font-black mb-4">Destroy Your Friends.</h2>
          <p className="text-lg text-purple-200/60 mb-8 max-w-sm">Generate a 1v1 shareable link. Both take the exact same test. Winner takes the XP drop.</p>

          <div className="w-full p-4 bg-black/50 rounded-2xl border border-white/10 flex items-center justify-between mb-6 shadow-inner">
            <span className="font-mono text-muted-foreground truncate">quizwar.io/battle/ax7-9q2</span>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="px-5 py-2.5 bg-primary text-white font-bold rounded-xl shadow-[0_0_20px_rgba(124,58,237,0.4)]">Copy</motion.button>
          </div>

          <div className="flex items-center gap-4 border-t border-white/10 pt-6 w-full mt-auto">
            <div className="flex -space-x-3">
              {[1, 2, 3].map(i => <motion.div initial={{ x: -10, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.1 }} key={i} className="w-10 h-10 rounded-full bg-secondary border-2 border-background flex items-center justify-center text-xs font-bold text-muted-foreground shadow-lg">U{i}</motion.div>)}
            </div>
            <span className="text-sm font-bold text-muted-foreground">12,400+ battles fought today</span>
          </div>
        </motion.div>
      </section>

      {/* 9. TESTIMONIALS */}
      <section className="w-full max-w-7xl px-4 py-24 text-center">
        <h2 className="text-4xl font-black mb-16">Topper Stories</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { tag: "JEE Mains - 99.8%ile", text: "The Pressure Mode perfectly simulated exam anxiety. By the time the real exam came, I was completely immune to stress." },
            { tag: "TCS Ninja Selected", text: "The live battles forced me to improve my speed logic exponentially. Increased my accuracy from 40% to 85%." },
            { tag: "React Sr. Dev", text: "The AI Insights pinpointed that my weakness was purely in useEffect cleanup functions. Fixed it and smashed the interview." }
          ].map((t, idx) => (
            <div key={idx} className="p-8 bg-secondary/10 border border-white/5 rounded-3xl text-left flex flex-col gap-6">
              <div className="flex gap-1 text-yellow-500">
                {[1, 2, 3, 4, 5].map(star => <Star key={star} className="w-5 h-5 fill-current" />)}
              </div>
              <p className="text-lg font-medium leading-relaxed italic">&quot;{t.text}&quot;</p>
              <div className="mt-auto">
                <div className="font-bold">{t.tag}</div>
                <div className="text-sm text-primary flex items-center gap-1 mt-1"><CheckCircle2 className="w-4 h-4" /> Verified User</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER CTA */}
      <footer className="w-full py-20 border-t border-white/10 bg-black flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-5xl font-black mb-8">Ready to step into the arena?</h2>
        <Link href="/auth" className="px-12 py-6 bg-white text-black font-black text-xl rounded-full transition-transform hover:scale-105 mb-12 shadow-[0_0_50px_rgba(255,255,255,0.2)]">
          Create Free Account
        </Link>
        <p className="text-muted-foreground">© 2026 QuizWar. Build for the elite.</p>
      </footer>
    </div>
  );
}

// Subcomponents
function ActionCard({ icon, title, desc, bg }: any) {
  return (
    <Link href="/dashboard" className="h-full block">
      <motion.div
        whileHover={{ y: -5, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={`h-full p-6 sm:p-8 rounded-3xl border ${bg} transition-all flex flex-col items-center justify-center text-center group cursor-pointer shadow-lg`}
      >
        <div className="mb-4 lg:mb-6 group-hover:scale-125 transition-transform duration-300 drop-shadow-lg">{icon}</div>
        <h3 className="font-bold text-lg md:text-xl mb-2 group-hover:text-white transition-colors">{title}</h3>
        <p className="text-xs md:text-sm font-medium opacity-70 group-hover:opacity-100 transition-opacity">{desc}</p>
      </motion.div>
    </Link>
  )
}

function StatBox({ num, label }: any) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="text-4xl md:text-5xl font-black mb-2">{num}</div>
      <div className="text-sm md:text-base font-bold text-primary uppercase tracking-wider">{label}</div>
    </div>
  )
}
