"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@repo/ui";
import { organizerApi, type OrganizerDashboard } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<OrganizerDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) {
      router.push("/login");
      return;
    }

    organizerApi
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
          <h1 className="text-3xl font-bold">Organizatör Paneli</h1>
          <div className="flex gap-2">
            <Link href="/dashboard/events/new">
              <Button>+ Yeni Etkinlik</Button>
            </Link>
            <Link href="/">
              <Button variant="outline">Ana Sayfa</Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border p-6">
            <p className="text-sm text-gray-500">Toplam Etkinlik</p>
            <p className="mt-1 text-3xl font-bold">{dashboard.stats.totalEvents}</p>
          </div>
          <div className="rounded-xl border p-6">
            <p className="text-sm text-gray-500">Yayındaki Etkinlik</p>
            <p className="mt-1 text-3xl font-bold">{dashboard.stats.publishedEvents}</p>
          </div>
          <div className="rounded-xl border p-6">
            <p className="text-sm text-gray-500">Toplam Sipariş</p>
            <p className="mt-1 text-3xl font-bold">{dashboard.stats.totalOrders}</p>
          </div>
          <div className="rounded-xl border p-6">
            <p className="text-sm text-gray-500">Toplam Gelir</p>
            <p className="mt-1 text-3xl font-bold text-green-600">
              {Number(dashboard.stats.totalRevenue).toFixed(2)} ₺
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border p-6">
            <h2 className="mb-4 text-lg font-semibold">Yaklaşan Etkinlikler</h2>
            {dashboard.upcomingEvents.length === 0 ? (
              <p className="text-sm text-gray-500">Yaklaşan etkinlik yok.</p>
            ) : (
              <div className="space-y-3">
                {dashboard.upcomingEvents.map((event) => (
                  <div key={event.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{event.title}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(event.date).toLocaleDateString("tr-TR")}
                      </p>
                    </div>
                    <span className="text-sm text-gray-500">
                      {event._count?.orders ?? 0} sipariş
                    </span>
                  </div>
                ))}
              </div>
            )}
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
                        {order.user?.firstName} {order.user?.lastName}
                      </p>
                      <p className="text-sm text-gray-500">
                        {order.event.title}
                      </p>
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
      </div>
    </main>
  );
}
