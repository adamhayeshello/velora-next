"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";

export default function Toast() {
  const { toast } = useStore();
  const [lastMessage, setLastMessage] = useState("");

  useEffect(() => {
    if (toast) setLastMessage(toast);
  }, [toast]);

  const visible = toast.length > 0;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-0 bottom-5 z-[90] flex justify-center px-4 transition-all duration-300 sm:bottom-7 ${
        visible
          ? "translate-y-0 opacity-100"
          : "translate-y-3 opacity-0"
      }`}
    >
      <div className="flex max-w-md items-center gap-2.5 rounded-full bg-espresso py-3 pl-4 pr-5 text-ivory shadow-[0_18px_45px_rgba(43,26,16,0.35)]">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold text-espresso">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m4.5 12.5 5 5 10-11" />
          </svg>
        </span>
        <p className="text-[13.5px] font-medium leading-snug">
          {visible ? toast : lastMessage}
        </p>
      </div>
    </div>
  );
}
