"use client";

export function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="sr-only z-[100] -translate-y-px bg-blue-600 px-4 py-3 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-0 focus:top-0 focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
    >
      Icerige atla
    </a>
  );
}
