import React from "react";
import { Sparkles } from "lucide-react";

interface OnboardingShowcaseProps {
  selectedIndustry: string;
}

export function OnboardingShowcase({
  selectedIndustry,
}: OnboardingShowcaseProps) {
  return (
    <div className="hidden md:flex md:col-span-5 bg-card flex-col items-center justify-center relative md:border-l border-border p-10 overflow-hidden">
      {/* Subtle ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Inspirational Graphic */}
      <div className="relative z-10 w-full flex flex-col items-center justify-center flex-1">
        {/* Animated Abstract SVG Core */}
        <div className="relative w-72 h-72 flex items-center justify-center mb-10">
          <svg
            viewBox="0 0 200 200"
            className="absolute inset-0 w-full h-full text-primary"
            style={{ animation: "spin 40s linear infinite" }}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <style>
              {`
                @keyframes spin { 100% { transform: rotate(360deg); } }
              `}
            </style>
            {/* Orbital Rings */}
            <g stroke="currentColor" className="opacity-40" strokeWidth="0.5">
              <ellipse
                cx="100"
                cy="100"
                rx="80"
                ry="25"
                transform="rotate(0 100 100)"
              />
              <ellipse
                cx="100"
                cy="100"
                rx="80"
                ry="25"
                transform="rotate(45 100 100)"
              />
              <ellipse
                cx="100"
                cy="100"
                rx="80"
                ry="25"
                transform="rotate(90 100 100)"
              />
              <ellipse
                cx="100"
                cy="100"
                rx="80"
                ry="25"
                transform="rotate(135 100 100)"
              />
            </g>
            {/* Concentric boundaries */}
            <circle
              cx="100"
              cy="100"
              r="60"
              stroke="currentColor"
              strokeWidth="0.5"
              strokeDasharray="4 4"
              className="opacity-30"
            />
            <circle
              cx="100"
              cy="100"
              r="40"
              stroke="currentColor"
              strokeWidth="0.5"
              className="opacity-20"
            />
          </svg>

          {/* Floating inner core */}
          <div className="relative z-10 size-16 rounded-full bg-background border border-primary/20 shadow-[0_0_40px_-10px_rgba(var(--primary),0.3)] flex items-center justify-center">
            <Sparkles className="size-6 text-primary" />
          </div>
        </div>

        {/* Inspirational Copy */}
        <div className="text-center max-w-70 space-y-4">
          <div className="inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-primary/10 text-primary text-[10px] font-semibold tracking-widest uppercase mb-2 border border-primary/20">
            {selectedIndustry || "Getting Started"}
          </div>
        </div>
      </div>
    </div>
  );
}
