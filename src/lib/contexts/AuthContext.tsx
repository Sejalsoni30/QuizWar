"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { User, onAuthStateChanged } from "firebase/auth";
import { ref, get, set } from "firebase/database";
import { auth, rtdb } from "@/lib/firebase/config";
import { usePathname, useRouter } from "next/navigation";

interface UserProfile {
    uid: string;
    email: string | null;
    displayName: string | null;
    role: "student" | "teacher" | "admin";
    xp: number;
    level: number;
    streak: number;
}

interface AuthContextType {
    user: User | null;
    profile: UserProfile | null;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, profile: null, loading: true });

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                setUser(firebaseUser);

                try {
                    // Fetch extra profile data from Realtime DB
                    const userRef = ref(rtdb, `users/${firebaseUser.uid}`);
                    const snapshot = await get(userRef);

                    if (snapshot.exists()) {
                        setProfile(snapshot.val() as UserProfile);
                    } else {
                        // Create default profile for first-time login
                        const newProfile: UserProfile = {
                            uid: firebaseUser.uid,
                            email: firebaseUser.email,
                            displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Student",
                            role: "student",
                            xp: 0,
                            level: 1,
                            streak: 0,
                        };
                        await set(userRef, newProfile);
                        setProfile(newProfile);
                    }
                } catch (error) {
                    console.error("Realtime DB Error:", error);
                    // Fallback profile if DB is not yet set up
                    setProfile({
                        uid: firebaseUser.uid,
                        email: firebaseUser.email,
                        displayName: firebaseUser.displayName || "Student",
                        role: "student",
                        xp: 0,
                        level: 1,
                        streak: 0,
                    });
                }
            } else {
                setUser(null);
                setProfile(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Route Protection Logic
    useEffect(() => {
        if (!loading) {
            const publicRoutes = ["/", "/auth"];
            const isPublicRoute = publicRoutes.includes(pathname);

            if (!user && !isPublicRoute) {
                router.push("/");
            } else if (user && pathname === "/auth") {
                router.push("/dashboard");
            }
        }
    }, [user, loading, pathname, router]);

    return (
        <AuthContext.Provider value={{ user, profile, loading }}>
            {children}
            {loading && (
                <div className="fixed inset-0 z-[9999] bg-background flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                        <p className="text-muted-foreground text-sm font-medium">Loading QuizWar...</p>
                    </div>
                </div>
            )}
        </AuthContext.Provider>
    );
};
