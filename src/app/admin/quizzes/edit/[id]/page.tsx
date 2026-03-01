"use client";

import { useState, useEffect } from "react";
import { Save, ArrowLeft, Type, Target, Hash, Loader2 } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { rtdb } from "@/lib/firebase/config";
import { ref, update, get } from "firebase/database";
import { useParams, useRouter } from "next/navigation";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyObj = any;

export default function AdminQuizEdit() {
    const params = useParams();
    const id = params.id as string;
    const router = useRouter();

    const [loadingData, setLoadingData] = useState(true);
    const [activeTab, setActiveTab] = useState<"details" | "questions">("details");
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("");
    const [difficulty, setDifficulty] = useState("Medium");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState("published");
    const [timeLimit, setTimeLimit] = useState<number>(60);
    const [positiveMarks, setPositiveMarks] = useState<number>(4);
    const [negativeMarks, setNegativeMarks] = useState<number>(1);
    const [xpPerCorrect, setXpPerCorrect] = useState<number>(10);
    const [questions, setQuestions] = useState<AnyObj[]>([]);

    useEffect(() => {
        if (!id) return;
        const fetchQuiz = async () => {
            try {
                const snapshot = await get(ref(rtdb, "quizzes/" + id));
                if (snapshot.exists()) {
                    const data = snapshot.val();
                    setTitle(data.title || "");
                    setCategory(data.category || "");
                    setDifficulty(data.difficulty || "Medium");
                    setDescription(data.description || "");
                    setStatus(data.status || "published");
                    if (data.settings) {
                        setTimeLimit(data.settings.timeLimit || 60);
                        setPositiveMarks(data.settings.positiveMarks || 4);
                        setNegativeMarks(data.settings.negativeMarks || 1);
                        setXpPerCorrect(data.settings.xpPerCorrect || 10);
                    }
                    if (data.questions) {
                        setQuestions(data.questions.map((q: AnyObj, i: number) => ({ ...q, id: q.id ?? i + 1 })));
                    }
                } else {
                    setError("Quiz not found.");
                }
            } catch (err) {
                console.error(err);
                setError("Error loading quiz data.");
            } finally {
                setLoadingData(false);
            }
        };
        fetchQuiz();
    }, [id]);

    const addQuestion = (type: string) => {
        const newId = questions.length > 0 ? Math.max(...questions.map((q) => Number(q.id))) + 1 : 1;
        const newQ: AnyObj = { id: newId, type, text: "" };
        if (type === "mcq" || type === "multiselect") {
            newQ.options = ["", "", "", ""];
            newQ.answer = type === "mcq" ? 0 : [];
        } else if (type === "numerical") {
            newQ.answer = "";
        }
        setQuestions([...questions, newQ]);
    };

    const updateQuestion = (qId: number, field: string, value: AnyObj) => {
        setQuestions(questions.map(q => q.id === qId ? { ...q, [field]: value } : q));
    };

    const updateOption = (qId: number, optIndex: number, value: string) => {
        setQuestions(questions.map(q => {
            if (q.id === qId) {
                const newOptions = [...q.options];
                newOptions[optIndex] = value;
                return { ...q, options: newOptions };
            }
            return q;
        }));
    };

    const handleSave = async () => {
        setError(null);
        setIsSaving(true);
        try {
            if (!title.trim()) throw new Error("Quiz title is required.");
            const quizData = {
                title, category, difficulty, description, status,
                updatedAt: Date.now(),
                settings: { timeLimit, positiveMarks, negativeMarks, xpPerCorrect },
                questions: questions.map((q, index) => ({ ...q, order: index + 1 }))
            };
            await update(ref(rtdb, "quizzes/" + id), quizData);
            router.push("/admin/quizzes/" + id);
        } catch (err: AnyObj) {
            setError(err.message || "Failed to update quiz");
        } finally {
            setIsSaving(false);
        }
    };

    if (loadingData) {
        return <div className="flex justify-center items-center py-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
    }

    if (error && !title) {
        return (
            <div className="text-center py-20 text-muted-foreground">
                <h2 className="text-2xl font-bold text-white mb-2">Error</h2>
                <p>{error}</p>
                <Link href="/admin/quizzes" className="mt-6 text-primary hover:underline inline-block">Back to Quizzes</Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-24">
            {/* Sticky Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-secondary/10 border border-white/5 p-6 rounded-3xl backdrop-blur-md sticky top-4 z-40">
                <div>
                    <Link href={"/admin/quizzes/" + id} className="text-muted-foreground hover:text-white flex items-center gap-2 text-sm font-bold mb-2 transition-colors">
                        <ArrowLeft className="w-4 h-4" /> Cancel Edit
                    </Link>
                    <h1 className="text-3xl font-black">Editing: {title}</h1>
                </div>
                <div className="flex gap-4">
                    <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-4 py-3 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors font-bold">
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                    </select>
                    <button onClick={handleSave} disabled={isSaving} className="px-6 py-3 bg-gradient-to-r from-primary to-purple-600 text-white font-black rounded-xl flex items-center gap-2 hover:scale-105 transition-transform shadow-[0_0_20px_rgba(124,58,237,0.4)] disabled:opacity-50 disabled:hover:scale-100">
                        {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                        Save Changes
                    </button>
                </div>
            </div>

            {error && <div className="p-4 bg-destructive/20 border border-destructive/50 text-destructive-foreground rounded-xl text-sm font-medium">{error}</div>}

            {/* Tabs */}
            <div className="flex gap-2 p-1 bg-black/40 rounded-2xl border border-white/5 w-fit">
                <button onClick={() => setActiveTab("details")} className={"px-8 py-3 rounded-xl font-bold transition-colors " + (activeTab === "details" ? "bg-primary text-white" : "text-muted-foreground hover:text-white")}>
                    1. Quiz Details
                </button>
                <button onClick={() => setActiveTab("questions")} className={"px-8 py-3 rounded-xl font-bold transition-colors " + (activeTab === "questions" ? "bg-primary text-white" : "text-muted-foreground hover:text-white")}>
                    2. Question Bank ({questions.length})
                </button>
            </div>

            <AnimatePresence mode="wait">

                {/* TAB 1: DETAILS */}
                {activeTab === "details" && (
                    <motion.div key="details" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="bg-secondary/20 border border-white/5 rounded-3xl p-8 space-y-8">
                        <div>
                            <label className="block text-sm font-bold text-muted-foreground mb-2">Quiz Title</label>
                            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-xl font-bold focus:outline-none focus:border-primary transition-colors" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-sm font-bold text-muted-foreground mb-2">Category</label>
                                <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl p-4 focus:outline-none focus:border-primary transition-colors" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-muted-foreground mb-2">Difficulty</label>
                                <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl p-4 focus:outline-none focus:border-primary transition-colors appearance-none">
                                    <option value="Easy">Easy</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Hard">Hard</option>
                                    <option value="Extreme">Extreme</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-muted-foreground mb-2">Description / Instructions</label>
                            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Visible to students before they start..." className="w-full bg-black/50 border border-white/10 rounded-xl p-4 min-h-[120px] focus:outline-none focus:border-primary transition-colors" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-6 bg-black/40 rounded-2xl border border-white/5">
                            <div>
                                <label className="block text-sm font-bold text-muted-foreground mb-2">Time Limit (mins)</label>
                                <input type="number" value={timeLimit} onChange={(e) => setTimeLimit(Number(e.target.value))} className="w-full bg-transparent border-b border-white/20 p-2 text-xl font-black focus:outline-none focus:border-primary" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-muted-foreground mb-2">XP / Correct</label>
                                <input type="number" value={xpPerCorrect} onChange={(e) => setXpPerCorrect(Number(e.target.value))} className="w-full bg-transparent border-b border-white/20 p-2 text-xl font-black text-blue-400 focus:outline-none focus:border-blue-400" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-muted-foreground mb-2">Positive Marks (+)</label>
                                <input type="number" value={positiveMarks} onChange={(e) => setPositiveMarks(Number(e.target.value))} className="w-full bg-transparent border-b border-white/20 p-2 text-xl font-black text-green-400 focus:outline-none focus:border-green-400" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-muted-foreground mb-2">Negative Marks (-)</label>
                                <input type="number" value={negativeMarks} onChange={(e) => setNegativeMarks(Number(e.target.value))} className="w-full bg-transparent border-b border-white/20 p-2 text-xl font-black text-destructive focus:outline-none focus:border-destructive" />
                            </div>
                        </div>
                        <div className="flex justify-end pt-4">
                            <button onClick={() => setActiveTab("questions")} className="px-8 py-4 bg-primary text-white font-bold rounded-xl flex items-center gap-2 hover:bg-primary/90 transition-colors">
                                Next: Edit Questions <ArrowLeft className="w-5 h-5 rotate-180" />
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* TAB 2: QUESTIONS */}
                {activeTab === "questions" && (
                    <motion.div key="questions" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">

                        {questions.map((q, index) => (
                            <div key={index} className="bg-secondary/20 border border-white/5 rounded-3xl p-6 relative group">
                                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                    <button
                                        onClick={() => setQuestions([...questions, { ...q, id: Math.max(...questions.map((qu) => Number(qu.id))) + 1 }])}
                                        className="text-xs font-bold text-muted-foreground hover:text-white bg-black/50 px-3 py-1.5 rounded-lg border border-white/10"
                                    >
                                        Duplicate
                                    </button>
                                    <button onClick={() => setQuestions(questions.filter((_, i) => i !== index))} className="text-xs font-bold text-destructive bg-destructive/10 hover:bg-destructive/20 px-3 py-1.5 rounded-lg border border-destructive/30">
                                        Delete
                                    </button>
                                </div>

                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-black text-white shrink-0">{index + 1}</div>
                                    <div className="text-sm font-bold text-muted-foreground uppercase tracking-widest bg-black/40 px-3 py-1 rounded-md">Single Choice</div>
                                    <input type="text" placeholder="Topic" value={q.topic || ""} onChange={(e) => updateQuestion(q.id, "topic", e.target.value)} className="bg-black/50 border border-white/10 rounded-lg px-3 py-1 text-sm focus:outline-none focus:border-primary" />
                                </div>

                                <div className="space-y-4">
                                    <textarea value={q.text} onChange={(e) => updateQuestion(q.id, "text", e.target.value)} placeholder="Question text..." className="w-full bg-black/50 border border-white/10 rounded-xl p-4 min-h-[100px] text-lg font-medium focus:outline-none focus:border-primary transition-colors resize-y" />

                                    {q.options && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {q.options.map((opt: string, optIdx: number) => (
                                                <div key={optIdx} className="flex items-center gap-3 bg-black/40 border border-white/10 rounded-xl p-3 focus-within:border-primary transition-colors">
                                                    <input
                                                        type="radio"
                                                        name={"q-" + q.id + "-answer"}
                                                        checked={(q.correct ?? q.answer) === optIdx}
                                                        onChange={() => updateQuestion(q.id, q.correct !== undefined ? "correct" : "answer", optIdx)}
                                                        className="w-4 h-4 accent-primary"
                                                    />
                                                    <input type="text" value={opt} onChange={(e) => updateOption(q.id, optIdx, e.target.value)} placeholder={"Option " + (optIdx + 1)} className="bg-transparent flex-1 focus:outline-none text-sm" />
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <textarea value={q.explanation || ""} onChange={(e) => updateQuestion(q.id, "explanation", e.target.value)} placeholder="Explanation (shown after exam)..." className="w-full bg-black/50 border border-white/10 rounded-xl p-3 min-h-[60px] text-sm text-green-400 focus:outline-none focus:border-green-500 transition-colors" />
                                </div>
                            </div>
                        ))}

                        {/* Add Question Toolbar */}
                        <div className="flex items-center justify-center gap-4 p-6 border-2 border-dashed border-white/10 rounded-3xl bg-black/20">
                            <span className="text-sm font-bold text-muted-foreground">Add new question:</span>
                            <button onClick={() => addQuestion("mcq")} className="px-4 py-2 bg-secondary/50 hover:bg-secondary rounded-xl flex items-center gap-2 text-sm font-bold transition-colors border border-white/5">
                                <Target className="w-4 h-4 text-blue-400" /> MCQ
                            </button>
                            <button onClick={() => addQuestion("multiselect")} className="px-4 py-2 bg-secondary/50 hover:bg-secondary rounded-xl flex items-center gap-2 text-sm font-bold transition-colors border border-white/5">
                                <Type className="w-4 h-4 text-green-400" /> Multi-Select
                            </button>
                            <button onClick={() => addQuestion("numerical")} className="px-4 py-2 bg-secondary/50 hover:bg-secondary rounded-xl flex items-center gap-2 text-sm font-bold transition-colors border border-white/5">
                                <Hash className="w-4 h-4 text-orange-400" /> Numerical
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
