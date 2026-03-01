"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    BarChart3, Users, Settings, PlusCircle, Database, LayoutDashboard, ShieldAlert
} from "lucide-react";
import { useState } from "react";

const ADMIN_LINKS = [
    { name: "Dashboard", href: "/admin", icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: "Manage Quizzes", href: "/admin/quizzes", icon: <Database className="w-5 h-5" /> },
    { name: "Create Quiz", href: "/admin/quizzes/create", icon: <PlusCircle className="w-5 h-5" /> },
    { name: "Analytics", href: "/admin/analytics", icon: <BarChart3 className="w-5 h-5" /> },
    { name: "Users & Roles", href: "/admin/users", icon: <Users className="w-5 h-5" /> },
    { name: "Settings", href: "/admin/settings", icon: <Settings className="w-5 h-5" /> },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [isAdmin] = useState(true); // TODO: Replace with real Firebase Auth check

    if (!isAdmin) {
        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
                <ShieldAlert className="w-24 h-24 text-destructive mb-6" />
                <h1 className="text-4xl font-black mb-2">Access Denied</h1>
                <p className="text-muted-foreground text-lg mb-8 text-center max-w-md">
                    You need Administrator privileges to view this section.
                </p>
                <Link href="/dashboard" className="px-8 py-4 bg-primary text-white font-bold rounded-full">
                    Return to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background flex">
            {/* Admin Sidebar */}
            <aside className="w-72 bg-secondary/20 border-r border-white/5 flex flex-col sticky top-0 h-screen hidden lg:flex">
                <div className="p-6 border-b border-white/5">
                    <Link href="/admin" className="flex items-center gap-2 text-2xl font-black text-primary">
                        <ShieldAlert className="w-8 h-8" />
                        AdminBase
                    </Link>
                    <div className="mt-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">Ultimate Control Panel</div>
                </div>

                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {ADMIN_LINKS.map(link => {
                        const isActive = pathname === link.href || (pathname.startsWith(link.href) && link.href !== '/admin');
                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold ${isActive
                                        ? "bg-primary text-white shadow-[0_0_20px_rgba(124,58,237,0.3)]"
                                        : "text-muted-foreground hover:bg-white/5 hover:text-white"
                                    }`}
                            >
                                {link.icon}
                                {link.name}
                            </Link>
                        )
                    })}
                </nav>

                <div className="p-4 border-t border-white/5">
                    <Link href="/dashboard" className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-white transition-colors">
                        Exit Admin Panel
                    </Link>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
                {/* Mobile Header (Hidden on large screens) */}
                <header className="lg:hidden p-4 border-b border-white/5 flex items-center justify-between bg-black/50 backdrop-blur-md sticky top-0 z-50">
                    <Link href="/admin" className="text-xl font-black text-primary flex items-center gap-2">
                        <ShieldAlert className="w-6 h-6" /> AdminBase
                    </Link>
                    <button className="p-2 bg-secondary rounded-lg">
                        <Settings className="w-5 h-5" />
                    </button>
                </header>

                {/* Dynamic Content */}
                <div className="flex-1 p-4 md:p-8 w-full max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
