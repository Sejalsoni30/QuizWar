"use client";

import { useEffect, useState } from "react";
import {
    Plus, Search, MoreVertical, Edit2, Trash2, Eye, Filter, CheckCircle2, XCircle, Clock, Loader2
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ref, get, remove, set } from "firebase/database";
import { rtdb } from "@/lib/firebase/config";
import { examQuestions, examMeta } from "@/lib/data/examQuestions";

export default function AdminQuizzes() {
    const router = useRouter();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [quizzes, setQuizzes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
                const snapshot = await get(ref(rtdb, "quizzes"));
                if (snapshot.exists()) {
                    const data = snapshot.val();
                    const fetchedQuizzes = Object.entries(data).map(([id, val]) => ({
                        id,
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        ...(val as any)
                    }));
                    // Sort newest first
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    fetchedQuizzes.sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0));
                    setQuizzes(fetchedQuizzes);
                } else {
                    setQuizzes([]);
                }
            } catch (error) {
                console.error("Error fetching quizzes:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchQuizzes();
    }, []);

    const handleSeedQuizzes = async () => {
        try {
            const categories = {
                "jee-advanced-1": "Engineering Entrance",
                "neet-1": "Medical Entrance",
                "coding-1": "SDE Interviews",
                "gk-1": "All-India Competition"
            };
            const difficulty = {
                "jee-advanced-1": "Extreme",
                "neet-1": "Hard",
                "coding-1": "Hard",
                "gk-1": "Medium"
            };
            const now = Date.now();
            const updates = [];
            for (const [id, questions] of Object.entries(examQuestions)) {
                const meta = examMeta[id];
                const quizData = {
                    id: id,
                    title: meta.title,
                    category: categories[id as keyof typeof categories],
                    status: "published",
                    difficulty: difficulty[id as keyof typeof difficulty],
                    settings: {
                        timeLimit: 250, // 5 min/Q * 50 Qs
                        passingScore: 50,
                        xpPerCorrect: meta.xpPerCorrect,
                    },
                    questions: questions,
                    attempts: 0,
                    createdAt: now,
                    updatedAt: now,
                    description: `Full-length mock with ${meta.totalQuestions} questions. 5 min/Q.`
                };
                updates.push(set(ref(rtdb, `quizzes/${id}`), quizData));
            }
            await Promise.all(updates);
            alert("Quizzes seeded successfully! Please refresh.");
        } catch (error) {
            console.error("Error seeding quizzes:", error);
            alert("Failed to seed quizzes.");
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this quiz?")) {
            try {
                await remove(ref(rtdb, `quizzes/${id}`));
                setQuizzes(quizzes.filter(q => q.id !== id));
            } catch (error) {
                console.error("Error deleting quiz:", error);
                alert("Failed to delete quiz.");
            }
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">

            {/* Header & Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-black mb-2">Quiz Management</h1>
                    <p className="text-muted-foreground text-lg">Create, edit, and monitor all quizzes on the platform.</p>
                </div>
                <div className="flex gap-4">
                    <button onClick={handleSeedQuizzes} className="px-6 py-3 bg-yellow-500/20 text-yellow-500 font-bold rounded-xl flex items-center gap-2 transition-transform hover:scale-105 border border-yellow-500/50">
                        Seed Hardcoded Quizzes
                    </button>
                    <Link href="/admin/quizzes/create" className="px-6 py-3 bg-primary text-white font-bold rounded-xl flex items-center gap-2 transition-transform hover:scale-105 shadow-[0_0_20px_rgba(124,58,237,0.3)]">
                        <Plus className="w-5 h-5" /> Create New Quiz
                    </Link>
                </div>
            </div>

            {/* Filters & Search */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search quizzes by title, category, or ID..."
                        className="w-full pl-12 pr-4 py-3 bg-secondary/20 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors"
                    />
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-3 bg-secondary/20 border border-white/10 rounded-xl flex items-center gap-2 hover:bg-white/5 transition-colors font-medium">
                        <Filter className="w-4 h-4" /> Category
                    </button>
                    <button className="px-4 py-3 bg-secondary/20 border border-white/10 rounded-xl flex items-center gap-2 hover:bg-white/5 transition-colors font-medium">
                        <Filter className="w-4 h-4" /> Status
                    </button>
                </div>
            </div>

            {/* Data Table */}
            <div className="bg-secondary/20 border border-white/5 rounded-3xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/5 border-b border-white/5 text-sm uppercase tracking-wider text-muted-foreground">
                                <th className="p-4 font-bold">Quiz Title</th>
                                <th className="p-4 font-bold">Status</th>
                                <th className="p-4 font-bold">Details</th>
                                <th className="p-4 font-bold">Metrics</th>
                                <th className="p-4 font-bold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                                        Loading quizzes from database...
                                    </td>
                                </tr>
                            ) : quizzes.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                        No quizzes found. Create your first quiz to get started!
                                    </td>
                                </tr>
                            ) : quizzes.map((quiz) => (
                                <tr key={quiz.id} className="hover:bg-white/5 transition-colors group">
                                    <td className="p-4">
                                        <Link href={`/admin/quizzes/${quiz.id}`} className="font-bold text-lg mb-1 hover:text-primary transition-colors block">{quiz.title}</Link>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <span className="bg-black/40 px-2 py-1 rounded inline-block uppercase tracking-wider">{quiz.category}</span>
                                            <span className="truncate max-w-[100px]" title={quiz.id}>ID: {quiz.id}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold
                      ${(quiz.status === 'published' || quiz.status === 'Active') ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                                                (quiz.status === 'draft' || quiz.status === 'Draft') ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' :
                                                    'bg-red-500/10 text-red-400 border border-red-500/20'}`}
                                        >
                                            {(quiz.status === 'published' || quiz.status === 'Active') ? <CheckCircle2 className="w-3 h-3" /> :
                                                (quiz.status === 'draft' || quiz.status === 'Draft') ? <Clock className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                            {(quiz.status === 'published' || quiz.status === 'Active') ? "Active" :
                                                (quiz.status === 'draft' || quiz.status === 'Draft') ? "Draft" : quiz.status}
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm">
                                        <div className="font-medium">{quiz.questions?.length || 0} Qs</div>
                                        <div className="text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" /> {quiz.settings?.timeLimit || "N/A"}m</div>
                                    </td>
                                    <td className="p-4 text-sm">
                                        <div className="font-bold">{quiz.attempts || 0}</div>
                                        <div className="text-muted-foreground text-xs">Attempts</div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Link href={`/admin/quizzes/${quiz.id}`} className="p-2 hover:bg-blue-500/10 rounded-lg text-blue-400 inline-flex" aria-label="Quick View"><Eye className="w-4 h-4" /></Link>
                                            <Link href={`/admin/quizzes/edit/${quiz.id}`} className="p-2 hover:bg-yellow-500/10 rounded-lg text-yellow-500 inline-flex" aria-label="Edit Quiz"><Edit2 className="w-4 h-4" /></Link>
                                            <button onClick={() => handleDelete(quiz.id)} className="p-2 hover:bg-destructive/20 rounded-lg text-destructive" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                                            <button onClick={() => router.push(`/admin/quizzes/${quiz.id}`)} className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground"><MoreVertical className="w-4 h-4" /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {quizzes.length > 0 && (
                    <div className="p-4 border-t border-white/5 flex items-center justify-between text-sm text-muted-foreground">
                        <div>Showing 1 to {quizzes.length} of {quizzes.length} entries</div>
                        <div className="flex gap-2">
                            <button className="px-3 py-1 bg-black/40 rounded border border-white/10 hover:bg-white/10 disabled:opacity-50" disabled>Prev</button>
                            <button className="px-3 py-1 bg-primary text-white rounded border border-primary/50">1</button>
                            <button className="px-3 py-1 bg-black/40 rounded border border-white/10 hover:bg-white/10 disabled:opacity-50" disabled>Next</button>
                        </div>
                    </div>
                )}
            </div>

        </div>
    );
}
