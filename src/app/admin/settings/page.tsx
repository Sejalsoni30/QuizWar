import {
    Lock, MessageSquare, Shield, Save
} from "lucide-react";

export default function AdminSettings() {
    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl">

            {/* Header */}
            <div>
                <h1 className="text-4xl font-black mb-2">Global Settings</h1>
                <p className="text-muted-foreground text-lg">Configure platform-wide rules, security modes, and announcements.</p>
            </div>

            <div className="space-y-6">

                {/* Exam Security Settings */}
                <div className="bg-secondary/20 border border-white/5 rounded-3xl p-6 md:p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-400">
                            <Shield className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold">Exam Security (Global)</h2>
                            <p className="text-muted-foreground text-sm">Strict enforcement rules for all &apos;Exam Mode&apos; quizzes.</p>
                        </div>
                    </div>

                    <div className="space-y-4 divide-y divide-white/5">
                        <ToggleRow
                            title="Force Fullscreen Mode"
                            desc="Require users to be in fullscreen to attempt exams. Exiting triggers a warning."
                            enabled={true}
                        />
                        <ToggleRow
                            title="Strict Tab-Switching Detection"
                            desc="Automatically submit the exam if the user switches tabs more than 2 times."
                            enabled={true}
                        />
                        <ToggleRow
                            title="Webcam Monitoring (Beta)"
                            desc="Request camera access to randomly snapshot the user during the exam."
                            enabled={false}
                            isBeta
                        />
                    </div>
                </div>

                {/* Announcements System */}
                <div className="bg-secondary/20 border border-white/5 rounded-3xl p-6 md:p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-400">
                            <MessageSquare className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold">Global Announcements</h2>
                            <p className="text-muted-foreground text-sm">Pin a message to all user dashboards.</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-muted-foreground mb-2">Announcement Banner Text</label>
                            <textarea
                                className="w-full bg-black/50 border border-white/10 rounded-xl p-4 min-h-[100px] focus:outline-none focus:border-primary transition-colors"
                                placeholder="e.g., 'Scheduled maintenance happening at 12:00 PM EST.'"
                                defaultValue="🔥 The new 'Pressure Mode' is now live for all advanced quizzes!"
                            />
                        </div>
                        <div className="flex items-center gap-4">
                            <button className="px-6 py-3 bg-primary text-white font-bold rounded-xl flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-[0_0_20px_rgba(124,58,237,0.3)]">
                                Publish Announcement
                            </button>
                            <button className="px-6 py-3 border border-white/10 text-white font-bold rounded-xl hover:bg-white/5 transition-colors">
                                Clear Active Banner
                            </button>
                        </div>
                    </div>
                </div>

                {/* Maintenance / Danger Zone */}
                <div className="bg-destructive/5 border border-destructive/20 rounded-3xl p-6 md:p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 bg-destructive/20 rounded-2xl flex items-center justify-center text-destructive">
                            <Lock className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-red-200">Maintenance Mode</h2>
                            <p className="text-destructive text-sm font-bold">Caution: This will lock out all non-admin users.</p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-black/40 rounded-xl border border-destructive/30">
                        <div>
                            <div className="font-bold">Enable Maintenance Mode</div>
                            <div className="text-sm text-muted-foreground">Redirects all traffic to a &apos;Be Right Back&apos; page.</div>
                        </div>
                        <button className="relative inline-flex h-7 w-14 items-center rounded-full bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-destructive focus:ring-offset-2 focus:ring-offset-black">
                            <span className="inline-block h-5 w-5 translate-x-1 rounded-full bg-muted-foreground transition-transform" />
                        </button>
                    </div>
                </div>

            </div>

            <div className="flex justify-end pt-4">
                <button className="px-8 py-4 bg-gradient-to-r from-primary to-purple-600 text-white font-black rounded-full flex items-center gap-2 hover:scale-105 transition-transform shadow-[0_0_30px_rgba(124,58,237,0.5)]">
                    <Save className="w-5 h-5" /> Save All Settings
                </button>
            </div>

        </div>
    );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ToggleRow({ title, desc, enabled, isBeta = false }: any) {
    return (
        <div className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
            <div className="pr-4">
                <div className="font-bold text-lg flex items-center gap-2">
                    {title}
                    {isBeta && <span className="bg-primary/20 text-primary text-[10px] uppercase font-black px-2 py-0.5 rounded tracking-wider">Beta</span>}
                </div>
                <div className="text-sm text-muted-foreground">{desc}</div>
            </div>
            <button className={`relative inline - flex h - 7 w - 14 items - center rounded - full transition - colors focus: outline - none focus: ring - 2 focus: ring - primary focus: ring - offset - 2 focus: ring - offset - black shrink - 0 ${enabled ? 'bg-primary' : 'bg-white/10'} `}>
                <span className={`inline - block h - 5 w - 5 transform rounded - full bg - white transition - transform ${enabled ? 'translate-x-8' : 'translate-x-1'} `} />
            </button>
        </div>
    );
}
