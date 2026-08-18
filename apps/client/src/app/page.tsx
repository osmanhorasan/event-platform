"use client";

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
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
            Hoş geldin, {user.firstName} {user.lastName}
          </p>

          <p className="mt-1 text-sm text-gray-500">{user.email}</p>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Button variant="outline" onClick={logout}>
            Çıkış Yap
          </Button>
        </div>
      </div>

      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Bilet Satın Al</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <Input placeholder="E-posta adresiniz" />

          <div className="flex gap-2">
            <Button className="flex-1">Devam Et</Button>

            <Button variant="outline">İptal</Button>
          </div>
        </CardContent>
      </Card>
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
