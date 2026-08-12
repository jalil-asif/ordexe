import React from "react";

interface PhoneMockupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function PhoneMockup({
  children,
  className = "",
  ...props
}: PhoneMockupProps) {
  return (
    <div className={`relative w-81.25 h-168 ${className}`.trim()} {...props}>
      {/* Left Side Buttons (Action/Volume) */}
      <div className="absolute top-27.5 -left-0.5 h-6.5 w-0.75 bg-linear-to-b from-zinc-500 to-zinc-700 rounded-l-sm shadow-inner z-0"></div>
      <div className="absolute top-40 -left-0.5 h-13.5 w-0.75 bg-linear-to-b from-zinc-500 to-zinc-700 rounded-l-sm shadow-inner z-0"></div>
      <div className="absolute top-57.5 -left-0.5 h-13.5 w-0.75 bg-linear-to-b from-zinc-500 to-zinc-700 rounded-l-sm shadow-inner z-0"></div>

      {/* Right Side Button (Power) */}
      <div className="absolute top-45 -right-0.5 h-18.75 w-0.75 bg-linear-to-b from-zinc-500 to-zinc-700 rounded-r-sm shadow-inner z-0"></div>

      {/* Main Phone Body (Outer Metallic Rim) */}
      <div className="absolute inset-0 rounded-[3.4rem] p-0.75 bg-linear-to-br from-zinc-400 via-zinc-700 to-zinc-900 shadow-[0_16px_30px_-12px_rgba(0,0,0,0.5),inset_0_0_2px_1px_rgba(255,255,255,0.3)] z-10 overflow-hidden">
        {/* Antenna Bands (Cut into the rim) */}
        <div className="absolute top-20 -left-1 h-1.25 w-1.5 bg-zinc-800 z-20"></div>
        <div className="absolute top-20 -right-1 h-1.25 w-1.5 bg-zinc-800 z-20"></div>
        <div className="absolute bottom-20 -left-1 h-1.25 w-1.5 bg-zinc-800 z-20"></div>
        <div className="absolute bottom-20 -right-1 h-1.25 w-1.5 bg-zinc-800 z-20"></div>

        {/* Inner Black Bezel */}
        <div className="w-full h-full rounded-[3.2rem] bg-black p-2.5 relative">
          {/* Screen Area */}
          <div className="w-full h-full rounded-[2.6rem] bg-zinc-900 relative overflow-hidden ring-1 ring-zinc-800">
            {/* Dynamic Island */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 h-7 w-23.75 bg-black rounded-full z-30 flex items-center justify-between px-2.5 shadow-[inset_0_0_2px_rgba(255,255,255,0.05)] ring-1 ring-white/5">
              {/* Left Sensor */}
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 shadow-[inset_0_1px_2px_rgba(0,0,0,1)]"></div>
              {/* Right Camera Lens (slightly bluish reflection) */}
              <div className="w-2.5 h-2.5 rounded-full bg-[#111222] shadow-[inset_0_1px_2px_rgba(0,0,0,1)] flex items-center justify-center">
                <div className="w-1 h-1 rounded-full bg-blue-500/20"></div>
              </div>
            </div>

            {/* Glare/Reflection Effect (Subtle) */}
            <div className="absolute inset-0 bg-linear-to-tr from-transparent via-white/2 to-transparent pointer-events-none z-20"></div>

            {/* Content (Video or Image) */}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
