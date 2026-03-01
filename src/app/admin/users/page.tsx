"use client";

import { useEffect, useState } from "react";
import {
    Search, Filter, MoreVertical, ShieldAlert, Ban, RefreshCw, Mail, Loader2
} from "lucide-react";
import { ref, get, update } from "firebase/database";
import { rtdb } from "@/lib/firebase/config";

export default function AdminUsers() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const snapshot = await get(ref(rtdb, "users"));
                if (snapshot.exists()) {
                    const data = snapshot.val();
                    const fetchedUsers = Object.entries(data).map(([id, val]) => ({
                        id,
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        ...(val as any)
                    }));
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    fetchedUsers.sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0));
                    setUsers(fetchedUsers);
                } else {
                    setUsers([]);
                }
            } catch (error) {
                console.error("Error fetching users:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, []);

    const toggleRole = async (userId: string, currentRole: string) => {
        const newRole = currentRole === 'admin' ? 'student' : 'admin';
        if (confirm(`Are you sure you want to change this user's role to ${newRole}?`)) {
            try {
                await update(ref(rtdb, `users/${userId}`), { role: newRole });
                setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
            } catch (error) {
                console.error("Error updating role:", error);
                alert("Failed to update role.");
            }
        }
    };

    const toggleBan = async (userId: string, currentStatus: string) => {
        const newStatus = (currentStatus === 'Banned') ? 'Active' : 'Banned';
        const action = newStatus === 'Banned' ? 'ban' : 'unban';

        if (confirm(`Are you sure you want to ${action} this user?`)) {
            try {
                await update(ref(rtdb, `users/${userId}`), { status: newStatus });
                setUsers(users.map(u => u.id === userId ? { ...u, status: newStatus } : u));
            } catch (error) {
                console.error(`Error updating ban status:`, error);
                alert(`Failed to ${action} user.`);
            }
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-black mb-2">User Management</h1>
                    <p className="text-muted-foreground text-lg">Manage roles, review suspect accounts, and moderate the community.</p>
                </div>
            </div>

            {/* Filters & Search */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search by name, email, or ID..."
                        className="w-full pl-12 pr-4 py-3 bg-secondary/20 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors"
                    />
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-3 bg-secondary/20 border border-white/10 rounded-xl flex items-center gap-2 hover:bg-white/5 transition-colors font-medium">
                        <Filter className="w-4 h-4" /> Role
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
                                <th className="p-4 font-bold">User Details</th>
                                <th className="p-4 font-bold">Role</th>
                                <th className="p-4 font-bold">Performance</th>
                                <th className="p-4 font-bold">Status</th>
                                <th className="p-4 font-bold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                                        Loading users from database...
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                        No users found. Users will appear here once they sign up.
                                    </td>
                                </tr>
                            ) : users.map((user) => (
                                <tr key={user.id} className={`transition-colors group ${user.status === 'Banned' ? 'bg-red-900/10 opacity-75' : 'hover:bg-white/5'}`}>
                                    <td className="p-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-lg bg-primary/20 flex flex-col items-center justify-center font-black text-primary">
                                                {user.displayName?.charAt(0)?.toUpperCase() || "?"}
                                            </div>
                                            <div>
                                                <div className="font-bold text-lg mb-0.5">{user.displayName || "Anonymous"}</div>
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                    <Mail className="w-3 h-3" /> {user.email || "No email"}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded border 
                      ${user.role === 'admin' ? 'bg-purple-500/10 text-purple-400 border-purple-500/30' :
                                                user.role === 'teacher' ? 'bg-orange-500/10 text-orange-400 border-orange-500/30' :
                                                    'bg-blue-500/10 text-blue-400 border-blue-500/30'}`}
                                        >
                                            {user.role || 'student'}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="font-black text-sm">{user.xp || 0} XP <span className="text-muted-foreground font-medium ml-1">(Lvl {user.level || 1})</span></div>
                                        {user.createdAt && (
                                            <div className="text-xs text-muted-foreground mt-1">
                                                Joined: {new Date(user.createdAt).toLocaleDateString()}
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-4">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold
                      ${user.status !== 'Banned' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                                                'bg-red-500/10 text-red-400 border border-red-500/20'}`}
                                        >
                                            {user.status || 'Active'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => toggleRole(user.id, user.role)}
                                                className="p-2 bg-black/40 hover:bg-white/10 rounded-lg text-purple-400 border border-white/5"
                                                aria-label={user.role === 'admin' ? 'Demote to Student' : 'Promote to Admin'}
                                            >
                                                <ShieldAlert className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => toggleBan(user.id, user.status)}
                                                className="p-2 bg-black/40 hover:bg-destructive/20 rounded-lg text-destructive border border-white/5"
                                                aria-label={user.status === 'Banned' ? 'Unban User' : 'Ban User'}
                                            >
                                                {user.status === 'Banned' ? <RefreshCw className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                                            </button>
                                            <button className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground"><MoreVertical className="w-4 h-4" /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
