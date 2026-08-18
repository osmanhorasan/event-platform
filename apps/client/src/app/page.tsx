"use client";

import Link from "next/link";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ThemeToggle,
} from "@repo/ui";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/providers/auth-provider";

function HomeContent() {
  const { user, logout } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <main className="min-h-screen p-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Event Platform</h1>
          <p className="mt-2 text-gray-600">
            Hos geldin, {user.firstName} {user.lastName}
          </p>
          <p className="mt-1 text-sm text-gray-500">{user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="outline" onClick={logout}>
            Cikis Yap
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/events">
          <Card className="cursor-pointer transition-shadow hover:shadow-md">
            <CardHeader>
              <CardTitle>Etkinlikler</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">Tum etkinlikleri kesfedin ve bilet satin alin.</p>
              <Button className="mt-4">Kesfet</Button>
            </CardContent>
          </Card>
        </Link>

        <Link href="/my-tickets">
          <Card className="cursor-pointer transition-shadow hover:shadow-md">
            <CardHeader>
              <CardTitle>Biletlerim</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">Satin aldiginiz biletleri goruntuleyin.</p>
              <Button className="mt-4">Goruntule</Button>
            </CardContent>
          </Card>
        </Link>

        {user.role === "ORGANIZER" && (
          <Link href="/dashboard">
            <Card className="cursor-pointer transition-shadow hover:shadow-md">
              <CardHeader>
                <CardTitle>Organizator Paneli</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">Etkinliklerinizi yonetin ve satis raporlarinizi gorun.</p>
                <Button className="mt-4">Gir</Button>
              </CardContent>
            </Card>
          </Link>
        )}

        {user.role === "ADMIN" && (
          <Link href="/admin">
            <Card className="cursor-pointer transition-shadow hover:shadow-md">
              <CardHeader>
                <CardTitle>Admin Paneli</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">Sistem yonetimi, kullanici ve etkinlik onaylama.</p>
                <Button className="mt-4">Gir</Button>
              </CardContent>
            </Card>
          </Link>
        )}
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <ProtectedRoute>
      <HomeContent />
    </ProtectedRoute>
  );
}
