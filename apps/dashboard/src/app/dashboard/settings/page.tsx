"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from "@repo/ui";
import { authApi, type User } from "@/lib/api";
import { DashboardLayout } from "@/components/DashboardLayout";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) {
      router.push("/login");
      return;
    }

    authApi
      .me()
      .then(setUser)
      .catch(() => {
        const cached = sessionStorage.getItem("user");
        if (cached) setUser(JSON.parse(cached));
        else setError("Profil yüklenemedi");
      })
      .finally(() => setLoading(false));
  }, [router]);

  const logout = () => {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-xl space-y-6">
        <h1 className="text-3xl font-bold">Ayarlar</h1>

        {loading ? (
          <p className="text-gray-500">Yükleniyor...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : user ? (
          <Card>
            <CardHeader>
              <CardTitle>Profil</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Ad</label>
                <Input value={user.firstName || ""} readOnly />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Soyad</label>
                <Input value={user.lastName || ""} readOnly />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">E-posta</label>
                <Input value={user.email} readOnly />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Rol</label>
                <Input value={user.role} readOnly />
              </div>
              <Button variant="outline" onClick={logout}>
                Çıkış Yap
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
