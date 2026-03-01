"use client";

import { useState } from "react";
import {
    Save, ArrowLeft, Image as ImageIcon, Type, Target, Hash, FileSpreadsheet, Loader2
} from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { rtdb } from "@/lib/firebase/config";
import { ref, push, set } from "firebase/database";
import { useAuth } from "@/lib/contexts/AuthContext";
import { useRouter } from "next/navigation";

export default function AdminQuizBuilder() {
    const { user, profile } = useAuth();
    const router = useRouter();

    const [activeTab, setActiveTab] = useState<'details' | 'questions'>('details');
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Quiz Details State
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("JEE");
    const [difficulty, setDifficulty] = useState("Medium");
    const [description, setDescription] = useState("");
    const [timeLimit, setTimeLimit] = useState<number>(60);
    const [positiveMarks, setPositiveMarks] = useState<number>(4);
    const [negativeMarks, setNegativeMarks] = useState<number>(1);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [questions, setQuestions] = useState<any[]>([
        { id: 1, type: 'mcq', text: '', options: ['', '', '', ''], answer: 0 }
    ]);

    const addQuestion = (type: string) => {
        const newId = questions.length > 0 ? Math.max(...questions.map((q) => q.id)) + 1 : 1;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const newQ: any = { id: newId, type, text: '' };

        if (type === 'mcq' || type === 'multiselect') {
            newQ.options = ['', '', '', ''];
            newQ.answer = type === 'mcq' ? 0 : [];
        } else if (type === 'numerical') {
            newQ.answer = '';
        }

        setQuestions([...questions, newQ]);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateQuestion = (id: number, field: string, value: any) => {
        setQuestions(questions.map(q => q.id === id ? { ...q, [field]: value } : q));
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

    const handleSave = async (isDraft: boolean = false) => {
        if (!user) {
            setError("You must be logged in to create a quiz.");
            return;
        }

        setError(null);
        setIsSaving(true);

        try {
            if (!title.trim()) throw new Error("Quiz title is required.");
            if (questions.length === 0) throw new Error("At least one question is required.");

            const quizData = {
                title,
                category,
                difficulty,
                description,
                status: isDraft ? 'draft' : 'published',
                creatorId: user.uid,
                creatorName: profile?.displayName || "Admin",
                createdAt: Date.now(),
                settings: {
                    timeLimit,
                    positiveMarks,
                    negativeMarks
                },
                questions: questions.map((q, index) => ({
                    ...q,
                    order: index + 1
                }))
            };

            // Use RTDB push to auto-generate a unique key
            const newQuizRef = push(ref(rtdb, "quizzes"));
            await set(newQuizRef, quizData);

            router.push(`/admin/quizzes`);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            setError(err.message || "Failed to save quiz");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-24">

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-secondary/10 border border-white/5 p-6 rounded-3xl backdrop-blur-md sticky top-4 z-40">
                <div>
                    <Link href="/admin/quizzes" className="text-muted-foreground hover:text-white flex items-center gap-2 text-sm font-bold mb-2 transition-colors">
                        <ArrowLeft className="w-4 h-4" /> Back to Quizzes
                    </Link>
                    <h1 className="text-3xl font-black">Quiz Builder</h1>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => handleSave(true)}
                        disabled={isSaving}
                        className="px-6 py-3 border border-white/10 text-white font-bold rounded-xl hover:bg-white/5 transition-colors disabled:opacity-50"
                    >
                        Save Draft
                    </button>
                    <button
                        onClick={() => handleSave(false)}
                        disabled={isSaving}
                        className="px-6 py-3 bg-gradient-to-r from-primary to-purple-600 text-white font-black rounded-xl flex items-center gap-2 hover:scale-105 transition-transform shadow-[0_0_20px_rgba(124,58,237,0.4)] disabled:opacity-50 disabled:hover:scale-100"
                    >
                        {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                        Publish Quiz
                    </button>
                </div>
            </div>

            {error && (
                <div className="p-4 bg-destructive/20 border border-destructive/50 text-destructive-foreground rounded-xl text-sm font-medium">
                    {error}
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 p-1 bg-black/40 rounded-2xl border border-white/5 w-fit">
                <button
                    onClick={() => setActiveTab('details')}
                    className={`px-8 py-3 rounded-xl font-bold transition-colors ${activeTab === 'details' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'}`}
                >
                    1. Quiz Details
                </button>
                <button
                    onClick={() => setActiveTab('questions')}
                    className={`px-8 py-3 rounded-xl font-bold transition-colors ${activeTab === 'questions' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'}`}
                >
                    2. Question Bank ({questions.length})
                </button>
            </div>

            <AnimatePresence mode="wait">

                {/* TAB 1: DETAILS */}
                {activeTab === 'details' && (
                    <motion.div
                        key="details"
                        initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                        className="bg-secondary/20 border border-white/5 rounded-3xl p-8 space-y-8"
                    >
                        <div>
                            <label className="block text-sm font-bold text-muted-foreground mb-2">Quiz Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. JEE Advanced Mock Test 1"
                                className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-xl font-bold focus:outline-none focus:border-primary transition-colors"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-sm font-bold text-muted-foreground mb-2">Category</label>
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full bg-black/50 border border-white/10 rounded-xl p-4 focus:outline-none focus:border-primary transition-colors appearance-none"
                                >
                                    <option value="JEE">JEE</option>
                                    <option value="NEET">NEET</option>
                                    <option value="Coding / Placements">Coding / Placements</option>
                                    <option value="General Knowledge">General Knowledge</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-muted-foreground mb-2">Difficulty</label>
                                <select
                                    value={difficulty}
                                    onChange={(e) => setDifficulty(e.target.value)}
                                    className="w-full bg-black/50 border border-white/10 rounded-xl p-4 focus:outline-none focus:border-primary transition-colors appearance-none"
                                >
                                    <option value="Easy">Easy</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Hard">Hard</option>
                                    <option value="Extreme">Extreme</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-muted-foreground mb-2">Description / Instructions</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Visible to students before they start..."
                                className="w-full bg-black/50 border border-white/10 rounded-xl p-4 min-h-[120px] focus:outline-none focus:border-primary transition-colors"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-6 bg-black/40 rounded-2xl border border-white/5">
                            <div>
                                <label className="block text-sm font-bold text-muted-foreground mb-2">Time Limit (mins)</label>
                                <input
                                    type="number"
                                    value={timeLimit}
                                    onChange={(e) => setTimeLimit(Number(e.target.value))}
                                    className="w-full bg-transparent border-b border-white/20 p-2 text-xl font-black focus:outline-none focus:border-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-muted-foreground mb-2">Positive Marks (+)</label>
                                <input
                                    type="number"
                                    value={positiveMarks}
                                    onChange={(e) => setPositiveMarks(Number(e.target.value))}
                                    className="w-full bg-transparent border-b border-white/20 p-2 text-xl font-black text-green-400 focus:outline-none focus:border-green-400"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-muted-foreground mb-2">Negative Marks (-)</label>
                                <input
                                    type="number"
                                    value={negativeMarks}
                                    onChange={(e) => setNegativeMarks(Number(e.target.value))}
                                    className="w-full bg-transparent border-b border-white/20 p-2 text-xl font-black text-destructive focus:outline-none focus:border-destructive"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button onClick={() => setActiveTab('questions')} className="px-8 py-4 bg-primary text-white font-bold rounded-xl flex items-center gap-2 hover:bg-primary/90 transition-colors">
                                Next: Add Questions <ArrowLeft className="w-5 h-5 rotate-180" />
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* TAB 2: QUESTIONS */}
                {activeTab === 'questions' && (
                    <motion.div
                        key="questions"
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                    >
                        {/* Bulk Upload Banner */}
                        <div className="p-6 bg-blue-500/10 border border-blue-500/30 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 group">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl group-hover:scale-110 transition-transform"><FileSpreadsheet className="w-6 h-6" /></div>
                                <div>
                                    <h3 className="text-lg font-bold text-blue-100">Bulk Upload Questions</h3>
                                    <p className="text-sm text-blue-200/60">Upload a CSV file to instantly generate questions. Download the template here.</p>
                                </div>
                            </div>
                            <button className="px-6 py-3 bg-blue-500 text-white font-bold rounded-xl hover:bg-blue-600 transition-colors shrink-0">
                                Upload CSV
                            </button>
                        </div>

                        {/* Questions List */}
                        {questions.map((q, index) => (
                            <div key={q.id} className="bg-secondary/20 border border-white/5 rounded-3xl p-6 relative group">
                                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                    <button
                                        onClick={() => setQuestions([...questions, { ...q, id: Math.max(...questions.map((qu) => qu.id)) + 1 }])}
                                        className="text-xs font-bold text-muted-foreground hover:text-white bg-black/50 px-3 py-1.5 rounded-lg border border-white/10"
                                    >
                                        Duplicate
                                    </button>
                                    <button
                                        onClick={() => setQuestions(questions.filter(qu => qu.id !== q.id))}
                                        className="text-xs font-bold text-destructive bg-destructive/10 hover:bg-destructive/20 px-3 py-1.5 rounded-lg border border-destructive/30"
                                    >
                                        Delete
                                    </button>
                                </div>

                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-black text-white shrink-0">
                                        {index + 1}
                                    </div>
                                    <div className="text-sm font-bold text-muted-foreground uppercase tracking-widest bg-black/40 px-3 py-1 rounded-md">
                                        {q.type === 'mcq' ? 'Single Choice' : q.type === 'multiselect' ? 'Multiple Choice' : 'Numerical Entry'}
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <textarea
                                            value={q.text}
                                            onChange={(e) => updateQuestion(q.id, 'text', e.target.value)}
                                            placeholder="Type your question here..."
                                            className="w-full bg-black/50 border border-white/10 rounded-xl p-4 min-h-[100px] text-lg font-medium focus:outline-none focus:border-primary transition-colors resize-y"
                                        />
                                        <button className="mt-2 text-xs font-bold text-primary flex items-center gap-1 hover:underline"><ImageIcon className="w-3 h-3" /> Attach Media</button>
                                    </div>

                                    {(q.type === 'mcq' || q.type === 'multiselect') && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {q.options?.map((opt: string, optIdx: number) => (
                                                <div key={optIdx} className="flex items-center gap-3 bg-black/40 border border-white/10 rounded-xl p-3 focus-within:border-primary transition-colors">
                                                    <input
                                                        type={q.type === 'mcq' ? "radio" : "checkbox"}
                                                        name={`q-${q.id}-answer`}
                                                        checked={q.type === 'mcq' ? q.answer === optIdx : q.answer?.includes(optIdx)}
                                                        onChange={() => {
                                                            if (q.type === 'mcq') {
                                                                updateQuestion(q.id, 'answer', optIdx);
                                                            } else {
                                                                const currentAns = Array.isArray(q.answer) ? q.answer : [];
                                                                if (currentAns.includes(optIdx)) {
                                                                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                                                    updateQuestion(q.id, 'answer', currentAns.filter((a: any) => a !== optIdx));
                                                                } else {
                                                                    updateQuestion(q.id, 'answer', [...currentAns, optIdx]);
                                                                }
                                                            }
                                                        }}
                                                        className="w-4 h-4 accent-primary"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={opt}
                                                        onChange={(e) => updateOption(q.id, optIdx, e.target.value)}
                                                        placeholder={`Option ${optIdx + 1}`}
                                                        className="bg-transparent flex-1 focus:outline-none text-sm"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {q.type === 'numerical' && (
                                        <div className="flex items-center gap-4 bg-black/40 border border-white/10 rounded-xl p-4 md:w-1/2 focus-within:border-primary transition-colors">
                                            <Hash className="w-5 h-5 text-muted-foreground" />
                                            <input
                                                type="number"
                                                value={q.answer}
                                                onChange={(e) => updateQuestion(q.id, 'answer', e.target.value)}
                                                placeholder="Correct numerical answer"
                                                className="bg-transparent flex-1 focus:outline-none text-lg font-bold"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {/* Add Question Toolbar */}
                        <div className="flex items-center justify-center gap-4 p-6 border-2 border-dashed border-white/10 rounded-3xl bg-black/20">
                            <span className="text-sm font-bold text-muted-foreground">Add new:</span>
                            <button onClick={() => addQuestion('mcq')} className="px-4 py-2 bg-secondary/50 hover:bg-secondary rounded-xl flex items-center gap-2 text-sm font-bold transition-colors border border-white/5">
                                <Target className="w-4 h-4 text-blue-400" /> MCQ
                            </button>
                            <button onClick={() => addQuestion('multiselect')} className="px-4 py-2 bg-secondary/50 hover:bg-secondary rounded-xl flex items-center gap-2 text-sm font-bold transition-colors border border-white/5">
                                <Type className="w-4 h-4 text-green-400" /> Multi-Select
                            </button>
                            <button onClick={() => addQuestion('numerical')} className="px-4 py-2 bg-secondary/50 hover:bg-secondary rounded-xl flex items-center gap-2 text-sm font-bold transition-colors border border-white/5">
                                <Hash className="w-4 h-4 text-orange-400" /> Numerical
                            </button>
                        </div>

                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}
