"use client";

import OnboardingForm from "./OnboardingForm";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function OnboardingPage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const user = localStorage.getItem("user");
        if (!user) {
            navigate("/login");
            return;
        }

        const userData = JSON.parse(user);
        if (userData.hasCompletedOnboarding) {
            navigate("/home");
            return;
        }

        setLoading(false);
    }, [navigate]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-white">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-500 font-medium">Preparing your workspace...</p>
                </div>
            </div>
        );
    }

    return <OnboardingForm />;
}