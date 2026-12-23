"use client";

import { useState, type ReactNode } from "react";
import { Compass, Layers } from "lucide-react";

import { StickerFlood } from "@/components/ui/sticker-flood";

const settings = {
  fill: 0.24,
  size: 0.085,
};

function Rise({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{
        animation: `itsah-rise 1.1s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s both`,
      }}
    >
      <style>{`@keyframes itsah-rise { from { opacity: 0; transform: translateY(24px); } } @media (prefers-reduced-motion: reduce) { @keyframes itsah-rise { from { opacity: 0; } } }`}</style>
      {children}
    </div>
  );
}

function DemoContent(props: Partial<typeof settings> = {}) {
  const v = { ...settings, ...props };
  const [look, setLook] = useState<"shapes" | "stickers">("stickers");

  return (
    <main className="relative h-svh w-full overflow-hidden bg-[#13160b] text-[#eee6c7]">
      {/* Subtle architectural datum hairline & mode switch */}
      <div className="pointer-events-auto absolute inset-x-0 top-6 z-20 flex items-center justify-between px-[5vw]">
        <span className="font-mono text-[11px] tracking-[0.18em] text-[#eee6c7]/65 uppercase">
          ITSAH · MATTER &amp; GRAVITY
        </span>
        <button
          type="button"
          onClick={() => setLook((prev) => (prev === "stickers" ? "shapes" : "stickers"))}
          className="inline-flex items-center gap-2 border border-[#eee6c7]/25 bg-[#1c2011]/80 px-3.5 py-2 font-mono text-[11px] tracking-wider text-[#eee6c7] uppercase backdrop-blur-md transition hover:bg-[#eee6c7] hover:text-[#13160b]"
        >
          {look === "stickers" ? <Layers className="size-3.5" /> : <Compass className="size-3.5" />}
          {look === "stickers" ? "Paper Specimens" : "Minimal Forms"}
        </button>
      </div>

      {/* Editorial headline sits quietly behind the pouring architectural fragments */}
      <div className="pointer-events-none absolute inset-x-0 top-[22svh] flex justify-center px-[5vw] text-center">
        <Rise>
          <h1 className="text-[clamp(2.75rem,8vw,8.25rem)] leading-[0.92] font-normal tracking-[-0.045em]">
            Form Follows
            <br />
            <span className="text-[#eee6c7]/40 italic">Stillness.</span>
          </h1>
        </Rise>
      </div>

      <StickerFlood
        look={look}
        fill={Number(v.fill)}
        size={Number(v.size)}
        color="#d6cebc"
        className="relative"
      />
    </main>
  );
}

export default function Demo(props: Partial<typeof settings> = {}) {
  return (
    <div className="min-h-svh w-full bg-[#13160b]">
      <DemoContent {...props} />
    </div>
  );
}
