"use client";

import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { SkipToContent } from "@/components/ui/skip-to-content";

export function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SkipToContent />
      <Navbar />
      <main id="main-content" className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
