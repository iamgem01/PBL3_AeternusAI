import { useState } from "react";
import Sidebar from "@/components/layout/sidebar/sidebar";
import Dashboard from "@/components/layout/dashboard/dashboard";

export default function HomePage() {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-indigo-50/50 via-purple-50/50 to-pink-50/50 relative overflow-hidden">

            <div className="absolute inset-0 pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-200/20 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-200/20 rounded-full blur-[100px]"></div>
            </div>

            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

            <main
                className={`relative z-10 min-w-0 flex-1 h-dvh transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) ${
                    collapsed ? "ml-0" : "ml-0 md:ml-[var(--sidebar-width)]"
                }`}
            >
                <div className="h-full w-full">
                    <Dashboard />
                </div>
            </main>
        </div>
    );
}