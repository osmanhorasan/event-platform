"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, ThemeToggle } from "@repo/ui";
import { useAuth } from "@/providers/auth-provider";

const DASHBOARD_URL = process.env.NEXT_PUBLIC_DASHBOARD_URL ?? "http://localhost:3001";
const ADMIN_URL = process.env.NEXT_PUBLIC_ADMIN_URL ?? "http://localhost:3002";

export function Navbar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-md dark:border-gray-800 dark:bg-gray-950/80">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6" aria-label="Ana navigasyon">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-bold text-blue-600 dark:text-blue-400" aria-label="Event Platform Ana Sayfa">
            EventPlatform
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            <Link href="/events" className="text-sm font-medium text-gray-700 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400">
              Etkinlikler
            </Link>
            {user && (
              <Link href="/my-tickets" className="text-sm font-medium text-gray-700 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400">
                Biletlerim
              </Link>
            )}
            {user?.role === "ORGANIZER" && (
              <a href={DASHBOARD_URL} className="text-sm font-medium text-gray-700 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400">
                Organizator
              </a>
            )}
            {user?.role === "ADMIN" && (
              <a href={ADMIN_URL} className="text-sm font-medium text-gray-700 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400">
                Admin
              </a>
            )}
          </div>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {user ? (
            <div className="flex items-center gap-3">
              <Link href="/profile" className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-800">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                  {user.firstName?.[0]}{user.lastName?.[0]}
                </span>
                <span className="hidden lg:inline">{user.firstName}</span>
              </Link>
              <Button variant="outline" size="sm" onClick={logout}>
                Cikis
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="outline" size="sm">Giris Yap</Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Kayit Ol</Button>
              </Link>
            </div>
          )}
        </div>

        <button
          className="flex items-center justify-center rounded-md p-2 text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Menuyu kapat" : "Menuyu ac"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t bg-white px-4 pb-4 pt-2 dark:border-gray-800 dark:bg-gray-950 md:hidden">
          <div className="flex flex-col gap-2">
            <Link href="/events" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => setMobileOpen(false)}>
              Etkinlikler
            </Link>
            {user && (
              <Link href="/my-tickets" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => setMobileOpen(false)}>
                Biletlerim
              </Link>
            )}
            {user && (
              <Link href="/profile" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => setMobileOpen(false)}>
                Profil
              </Link>
            )}
            <hr className="dark:border-gray-800" />
            {user ? (
              <Button variant="outline" onClick={() => { logout(); setMobileOpen(false); }}>
                Cikis Yap
              </Button>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">Giris Yap</Button>
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Kayit Ol</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
