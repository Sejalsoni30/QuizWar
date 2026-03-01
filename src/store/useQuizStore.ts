import { create } from 'zustand';

interface QuizResult {
    score: number;
    totalXp: number;
    timeSpent: string;
    accuracy: number;
    answers: { q: string, correct: boolean, topic: string }[];
}

interface QuizState {
    currentQuestionIndex: number;
    score: number;
    answers: Record<string, any>;
    violations: number;
    isExamMode: boolean;
    lastResult: QuizResult | null;
    setAnswer: (questionId: string, answer: any) => void;
    nextQuestion: () => void;
    incrementViolations: () => void;
    resetQuiz: () => void;
    setExamMode: (isExam: boolean) => void;
    setLastResult: (result: QuizResult) => void;
}

export const useQuizStore = create<QuizState>((set) => ({
    currentQuestionIndex: 0,
    score: 0,
    answers: {},
    violations: 0,
    isExamMode: false,
    lastResult: null,
    setAnswer: (questionId, answer) => set((state) => ({
        answers: { ...state.answers, [questionId]: answer }
    })),
    nextQuestion: () => set((state) => ({ currentQuestionIndex: state.currentQuestionIndex + 1 })),
    incrementViolations: () => set((state) => ({ violations: state.violations + 1 })),
    resetQuiz: () => set({ currentQuestionIndex: 0, score: 0, answers: {}, violations: 0 }),
    setExamMode: (isExam) => set({ isExamMode: isExam }),
    setLastResult: (result) => set({ lastResult: result })
}));
