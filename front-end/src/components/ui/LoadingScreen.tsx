import { useEffect, useState } from "react";
import { BookOpen, Sparkles } from "@/components/icons";
import "./LoadingScreen.css";

interface LoadingScreenProps {
    title?: string;
    description?: string;
    variant?: "page" | "panel";
}

export default function LoadingScreen({
    title = "Preparing your workspace",
    description = "A moment to bring your notes and ideas together.",
    variant = "page",
}: LoadingScreenProps) {
    const [isTakingLonger, setIsTakingLonger] = useState(false);

    useEffect(() => {
        const timer = window.setTimeout(() => setIsTakingLonger(true), 12000);
        return () => window.clearTimeout(timer);
    }, []);

    return (
        <section
            className={`aeternus-loading aeternus-loading--${variant}`}
            data-loading-screen={variant}
            role="status"
            aria-live="polite"
            aria-busy="true"
        >
            {variant === "page" && (
                <div className="aeternus-loading__brand" aria-hidden="true">
                    <span className="aeternus-loading__brand-icon"><BookOpen size={19} /></span>
                    <span>Aeternus<span className="aeternus-loading__brand-dot">.</span></span>
                </div>
            )}

            <div className="aeternus-loading__content">
                <div className="aeternus-loading__illustration" aria-hidden="true">
                    <div className="aeternus-loading__halo" />
                    <div className="aeternus-loading__paper aeternus-loading__paper--back" />
                    <div className="aeternus-loading__paper aeternus-loading__paper--front">
                        <span /><span /><span />
                    </div>
                    <div className="aeternus-loading__book"><BookOpen size={38} /></div>
                    <div className="aeternus-loading__sparkle"><Sparkles size={18} /></div>
                </div>

                <p className="aeternus-loading__eyebrow">A LITTLE MOMENT, A LITTLE CLARITY</p>
                <h2 className="aeternus-loading__title">{title}<span aria-hidden="true">.</span></h2>
                <p className="aeternus-loading__description">{description}</p>

                <div className="aeternus-loading__track" aria-hidden="true"><span /></div>
                <p className="aeternus-loading__wait">
                    {isTakingLonger
                        ? "Taking a little longer. We’re still getting things ready for you."
                        : "Your next idea is worth a little space."}
                </p>
            </div>

            {variant === "page" && <p className="aeternus-loading__footer" aria-hidden="true">A calmer space for a clearer mind.</p>}
        </section>
    );
}
