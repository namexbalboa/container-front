"use client";

import { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import Sidebar from "@/components/dashboard/sidebar";
import Navbar from "@/components/dashboard/navbar";

const SIDEBAR_COLLAPSED_KEY = "container-web:sidebar-collapsed";

export default function DashboardLayoutClient({
    children,
}: {
    children: React.ReactNode;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [collapsed, setCollapsedState] = useState(false);

    // Restaura preferência salva (só depois do mount pra evitar mismatch)
    useEffect(() => {
        try {
            const stored = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
            if (stored === "1") setCollapsedState(true);
        } catch {
            /* ignore */
        }
    }, []);

    const setCollapsed = (next: boolean) => {
        setCollapsedState(next);
        try {
            localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
        } catch {
            /* ignore */
        }
    };

    return (
        <div className="h-screen flex">
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3000,
                    style: {
                        background: "#fff",
                        color: "#363636",
                        padding: "16px",
                        borderRadius: "8px",
                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                    },
                    success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
                    error: { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
                }}
            />
            <Sidebar
                open={sidebarOpen}
                setOpen={setSidebarOpen}
                collapsed={collapsed}
                setCollapsed={setCollapsed}
            />
            <div
                className={`flex-1 flex flex-col overflow-hidden transition-[padding] duration-200 ease-out ${
                    collapsed ? "lg:pl-14" : "lg:pl-52"
                }`}
            >
                <Navbar setSidebarOpen={setSidebarOpen} />
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-background p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
