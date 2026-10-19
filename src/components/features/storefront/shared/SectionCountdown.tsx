"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { TimerIcon } from "lucide-react";

interface SectionCountdownProps {
  title?: string | null;
  description?: string;
  targetDate?: string;
  imageUrl?: string;
}

export function SectionCountdown({
  title,
  description,
  targetDate,
  imageUrl,
}: SectionCountdownProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    expired: false,
  });

  useEffect(() => {
    if (!targetDate) return;
    const target = new Date(targetDate).getTime();
    if (isNaN(target)) return;

    const updateTimer = () => {
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: true });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds, expired: false });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  // An offer that has ended is hidden rather than left at 00:00:00:00.
  if (timeLeft.expired) return null;

  return (
    <div className="relative rounded-2xl overflow-hidden border border-border/80 bg-card shadow-sm">
      {imageUrl && (
        <div className="absolute inset-0 z-0 opacity-20">
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="(max-width: 896px) 100vw, 896px"
            className="object-cover"
          />
        </div>
      )}
      <div className="relative z-10 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
        <div className="space-y-2 max-w-md">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
            <TimerIcon className="size-3.5" />
            <span>Ends in</span>
          </div>
          {title && <h3 className="font-bold text-xl sm:text-2xl text-foreground">{title}</h3>}
          {description && (
            <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <TimeBox label="Days" value={timeLeft.days} />
          <span className="font-bold text-xl text-muted-foreground">:</span>
          <TimeBox label="Hours" value={timeLeft.hours} />
          <span className="font-bold text-xl text-muted-foreground">:</span>
          <TimeBox label="Mins" value={timeLeft.minutes} />
          <span className="font-bold text-xl text-muted-foreground">:</span>
          <TimeBox label="Secs" value={timeLeft.seconds} />
        </div>
      </div>
    </div>
  );
}

function TimeBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center justify-center bg-muted/60 border border-border/60 rounded-xl px-3.5 py-2.5 min-w-[58px] sm:min-w-[64px]">
      <span className="font-mono font-bold text-lg sm:text-xl text-foreground">
        {value.toString().padStart(2, "0")}
      </span>
      <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mt-0.5">
        {label}
      </span>
    </div>
  );
}
