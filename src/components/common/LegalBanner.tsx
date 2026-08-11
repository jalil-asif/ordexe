import React from "react";

interface LegalBannerProps {
  title: string;
  date: string;
}

export function LegalBanner({ title, date }: LegalBannerProps) {
  return (
    <section className="w-full bg-subtle py-16 md:py-20 flex flex-col items-center justify-center text-center">
      <h1 className="text-3xl sm:text-4xl font-medium mb-6">{title}</h1>
      <div className="bg-white rounded px-4 py-1.5 shadow-sm">
        <p className="text-sm font-medium text-muted-foreground">
          Last update: {date}
        </p>
      </div>
    </section>
  );
}
