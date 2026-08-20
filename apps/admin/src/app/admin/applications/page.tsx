"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@repo/ui";
import { adminApi } from "@/lib/api";

type Application = {
  id: string;
  companyName: string;
  taxId?: string;
  phone?: string;
  message?: string;
  status: string;
  createdAt: string;
  user: { id: string; email: string; firstName?: string; lastName?: string };
};

export default function ApplicationsPage() {
  const router = useRouter();
  const [items, setItems] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    adminApi
      .getApplications("PENDING")
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : "Yuklenemedi"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!sessionStorage.getItem("accessToken")) {
      router.push("/login");
      return;
    }
    load();
  }, [router]);

  const approve = async (id: string) => {
    await adminApi.approveApplication(id);
    load();
  };

  const reject = async (id: string) => {
    await adminApi.rejectApplication(id);
    load();
  };

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Organizator Basvurulari</h1>
          <Link href="/">
            <Button variant="outline">Geri</Button>
          </Link>
        </div>
        {loading && <p className="text-gray-500">Yukleniyor...</p>}
        {error && <p className="text-red-500">{error}</p>}
        <div className="space-y-3">
          {items.map((app) => (
            <div key={app.id} className="rounded-xl border p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{app.companyName}</p>
                  <p className="text-sm text-gray-500">
                    {app.user.email} · {app.user.firstName} {app.user.lastName}
                  </p>
                  {app.message && <p className="mt-2 text-sm">{app.message}</p>}
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => approve(app.id)}>Onayla</Button>
                  <Button variant="outline" onClick={() => reject(app.id)}>
                    Reddet
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {!loading && items.length === 0 && (
            <p className="text-sm text-gray-500">Bekleyen basvuru yok.</p>
          )}
        </div>
      </div>
    </main>
  );
}
