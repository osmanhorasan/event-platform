"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@repo/ui";
import { adminApi, type AdminDashboard } from "@/lib/api";

export default function AdminPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) {
      router.push("/login");
      return;
    }

    adminApi
      .getDashboard()
      .then(setDashboard)
      .catch(() => router.push("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Yükleniyor...</p>
      </main>
    );
  }

  if (!dashboard) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Veri yüklenemedi.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Admin Paneli</h1>
          <Link href="/">
            <Button variant="outline">Ana Sayfa</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border p-6">
            <p className="text-sm text-gray-500">Toplam Kullanıcı</p>
            <p className="mt-1 text-3xl font-bold">{dashboard.stats.totalUsers}</p>
          </div>
          <div className="rounded-xl border p-6">
            <p className="text-sm text-gray-500">Organizatör</p>
            <p className="mt-1 text-3xl font-bold">{dashboard.stats.totalOrganizers}</p>
          </div>
          <div className="rounded-xl border p-6">
            <p className="text-sm text-gray-500">Toplam Etkinlik</p>
            <p className="mt-1 text-3xl font-bold">{dashboard.stats.totalEvents}</p>
          </div>
          <div className="rounded-xl border p-6">
            <p className="text-sm text-gray-500">Toplam Gelir</p>
            <p className="mt-1 text-3xl font-bold text-green-600">
              {Number(dashboard.stats.totalRevenue).toFixed(2)} ₺
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Link href="/admin/users">
            <Card className="cursor-pointer hover:shadow-md">Kullanıcı Yönetimi</Card>
          </Link>
          <Link href="/admin/events">
            <Card className="cursor-pointer hover:shadow-md">Etkinlik Yönetimi</Card>
          </Link>
          <Link href="/admin/categories">
            <Card className="cursor-pointer hover:shadow-md">Kategori Yönetimi</Card>
          </Link>
          <Link href="/admin/plugins">
            <Card className="cursor-pointer hover:shadow-md">Plugin Yönetimi</Card>
          </Link>
          <Link href="/admin/reports">
            <Card className="cursor-pointer hover:shadow-md">Raporlar</Card>
          </Link>
          <Link href="/admin/applications">
            <Card className="cursor-pointer hover:shadow-md">Basvurular</Card>
          </Link>
          <Link href="/admin/payouts">
            <Card className="cursor-pointer hover:shadow-md">Payout / Plan</Card>
          </Link>
        </div>

        <div className="rounded-xl border p-6">
          <h2 className="mb-4 text-lg font-semibold">Son Siparişler</h2>
          {dashboard.recentOrders.length === 0 ? (
            <p className="text-sm text-gray-500">Henüz sipariş yok.</p>
          ) : (
            <div className="space-y-3">
              {dashboard.recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="font-medium">
                      {order.user?.firstName || ""} {order.user?.lastName || ""}
                      {!order.user && "Misafir"}
                    </p>
                    <p className="text-sm text-gray-500">{order.event?.title}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{Number(order.totalAmount).toFixed(2)} ₺</p>
                    <p className="text-xs text-gray-500">{order.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border p-6 ${className || ""}`}>
      {children}
    </div>
  );
}
