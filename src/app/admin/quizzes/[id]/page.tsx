"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ref, get } from "firebase/database";
import { rtdb } from "@/lib/firebase/config";
import { Loader2, ArrowLeft, Clock, Target, Edit2, CheckCircle } from "lucide-react";
import Link from "next/link";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type QuizData = any;

export default function QuizDetailsPage() {
    const params = useParams();
    const id = params.id as string;
    const router = useRouter();
    const [quiz, setQuiz] = useState<QuizData>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        const fetchQuiz = async () => {
            try {
                const quizRef = ref(rtdb, "quizzes/" + id);
                const snapshot = await get(quizRef);
                if (snapshot.exists()) {
                    setQuiz({ id, ...snapshot.val() });
                }
            } catch (error) {
                console.error("Error fetching quiz details:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchQuiz();
    }, [id]);

    if (loading) {
        return (
            <div className="flex justify-center items-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
        );
    }

    if (!quiz) {
        return (
            <div className="text-center py-20 text-muted-foreground">
                <h2 className="text-2xl font-bold text-white mb-2">Quiz Not Found</h2>
                <p>The quiz with ID &quot;{id}&quot; does not exist or has been removed.</p>
                <button onClick={() => router.push("/admin/quizzes")} className="mt-6 text-primary hover:underline">
                    Back to Quizzes
                </button>
            </div>
        );
    }

    const editHref = "/admin/quizzes/edit/" + quiz.id;

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
            <Link href="/admin/quizzes" className="inline-flex items-center gap-2 text-muted-foreground hover:text-white transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Quizzes
            </Link>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-black mb-2">{quiz.title}</h1>
                    <div className="flex flex-wrap gap-2 items-center text-sm text-muted-foreground">
                        <span className="bg-white/10 px-2 py-1 rounded text-white font-medium">{quiz.category}</span>
                        <span>•</span>
                        <span className="uppercase tracking-wider">{quiz.difficulty || "Medium"}</span>
                        <span>•</span>
                        <span>ID: {quiz.id}</span>
                    </div>
                </div>
                <Link href={editHref} className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl flex items-center gap-2 transition-transform hover:scale-105">
                    <Edit2 className="w-4 h-4" /> Edit Quiz
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-secondary/20 border border-white/5 rounded-2xl p-6">
                    <div className="text-muted-foreground text-sm font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Target className="w-4 h-4" /> Total Questions
                    </div>
                    <div className="text-3xl font-black">{quiz.questions?.length || 0}</div>
                </div>
                <div className="bg-secondary/20 border border-white/5 rounded-2xl p-6">
                    <div className="text-muted-foreground text-sm font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Clock className="w-4 h-4" /> Time Limit
                    </div>
                    <div className="text-3xl font-black">{quiz.settings?.timeLimit || "N/A"} <span className="text-lg text-muted-foreground">mins</span></div>
                </div>
                <div className="bg-secondary/20 border border-white/5 rounded-2xl p-6">
                    <div className="text-muted-foreground text-sm font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" /> XP Per Correct
                    </div>
                    <div className="text-3xl font-black text-green-400">+{quiz.settings?.xpPerCorrect || 0}</div>
                </div>
            </div>

            <div className="bg-secondary/20 border border-white/5 rounded-3xl p-6 space-y-4">
                <h2 className="text-2xl font-bold">Details</h2>
                <p className="text-lg text-muted-foreground">{quiz.description || "No description provided."}</p>
                <div className="grid grid-cols-2 gap-4 text-sm mt-4">
                    <div>
                        <span className="text-muted-foreground block mb-1">Status</span>
                        <span className="font-bold capitalize">{quiz.status}</span>
                    </div>
                    <div>
                        <span className="text-muted-foreground block mb-1">Passing Score</span>
                        <span className="font-bold">{quiz.settings?.passingScore || 0}%</span>
                    </div>
                </div>
            </div>

            <div className="bg-secondary/20 border border-white/5 rounded-3xl overflow-hidden">
                <div className="p-6 border-b border-white/5">
                    <h2 className="text-2xl font-bold">Questions Preview <span className="text-muted-foreground text-base font-normal">(first 10)</span></h2>
                </div>
                <div className="divide-y divide-white/5">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {quiz.questions?.slice(0, 10).map((q: any, i: number) => (
                        <div key={i} className="p-6 hover:bg-white/5 transition-colors">
                            <div className="flex gap-4">
                                <span className="text-2xl font-black text-white/20 w-8 shrink-0">{(i + 1).toString().padStart(2, "0")}</span>
                                <div className="flex-1 space-y-3">
                                    <div className="font-medium text-lg">{q.text}</div>
                                    <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded inline-block">{q.topic || "General"}</span>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                        {q.options?.map((opt: any, idx: number) => (
                                            <div key={idx} className={"p-3 rounded-lg border text-sm " + (idx === (q.correct ?? q.answer) ? "bg-green-500/10 border-green-500/50 text-green-400" : "bg-black/20 border-white/10 text-muted-foreground")}>
                                                {opt}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                {quiz.questions?.length > 10 && (
                    <div className="p-4 text-center text-muted-foreground text-sm border-t border-white/5 bg-black/20">
                        Showing 10 of {quiz.questions.length} questions. <Link href={editHref} className="text-primary hover:underline">Edit to see all.</Link>
                    </div>
                )}
            </div>
        </div>
    );
}
