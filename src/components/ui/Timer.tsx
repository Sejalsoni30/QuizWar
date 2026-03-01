"use client";

import { useEffect, useState, useRef } from "react";
import { Clock } from "lucide-react";

interface TimerProps {
    initialMinutes: number;
    onTimeUp: () => void;
    isExam?: boolean;
    onTick?: (timeLeft: number) => void;
}

export default function Timer({ initialMinutes, onTimeUp, isExam, onTick }: TimerProps) {
    const [timeLeft, setTimeLeft] = useState(initialMinutes * 60);
    const hasFired = useRef(false);

    useEffect(() => {
        if (timeLeft <= 0) {
            if (!hasFired.current) {
                hasFired.current = true;
                onTimeUp();
            }
            return;
        }

        const timerId = setInterval(() => {
            setTimeLeft((prev) => {
                const newTime = prev - 1;
                if (onTick) onTick(newTime);
                return newTime;
            });
        }, 1000);

        return () => clearInterval(timerId);
    }, [timeLeft, onTimeUp, onTick]);

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    const isWarning = timeLeft < 300; // Less than 5 mins

    const handleDebugClick = () => {
        if (process.env.NODE_ENV === 'development') {
            setTimeLeft(prev => prev > 65 ? 65 : 12);
        }
    };

    return (
        <div onClick={handleDebugClick} className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono font-bold text-lg border backdrop-blur-sm transition-colors cursor-pointer ${isWarning
            ? "bg-destructive/20 text-destructive border-destructive/50 animate-pulse"
            : "bg-secondary/50 text-white border-white/10"
            }`}>
            <Clock className={`w-5 h-5 ${isWarning ? "text-destructive" : "text-primary"}`} />
            {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            {isExam && <span className="text-xs uppercase ml-2 tracking-widest text-destructive">Exam</span>}
        </div>
    );
}
