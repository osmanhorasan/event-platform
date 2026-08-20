"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui";
import { organizerApi, type OrganizerDashboard, type Event, type Order } from "@/lib/api";
import { DashboardLayout } from "@/components/DashboardLayout";
import { statusColors, statusLabels } from "@/lib/constants";

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState<OrganizerDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    organizerApi
      .getDashboard()
      .then(setDashboard)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  const stats = dashboard?.stats || { totalEvents: 0, publishedEvents: 0, totalOrders: 0, totalRevenue: 0 };
  const recentOrders = dashboard?.recentOrders || [];
  const upcomingEvents = dashboard?.upcomingEvents || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <Link href="/dashboard/events/new">
            <button className="rounded-lg bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700">
              + Yeni Etkinlik
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Toplam Etkinlik</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalEvents}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Yayında Olan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{stats.publishedEvents}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Toplam Sipariş</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalOrders}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Toplam Gelir</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{stats.totalRevenue.toLocaleString("tr-TR")} TL</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Yaklaşan Etkinlikler</CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingEvents.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Yaklaşan etkinlik yok</p>
              ) : (
                <div className="space-y-4">
                  {upcomingEvents.slice(0, 5).map((event: Event) => (
                    <Link
                      key={event.id}
                      href={`/dashboard/events/${event.id}`}
                      className="flex items-center justify-between p-4 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div>
                        <h4 className="font-medium">{event.title}</h4>
                        <p className="text-sm text-gray-500">
                          {new Date(event.date).toLocaleDateString("tr-TR", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusColors[event.status] || "bg-gray-100 text-gray-800"}`}>
                        {statusLabels[event.status] || event.status}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
              <div className="mt-4 text-center">
                <Link href="/dashboard/events" className="text-blue-600 hover:underline text-sm">
                  Tüm etkinlikleri gör →
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Son Siparişler</CardTitle>
            </CardHeader>
            <CardContent>
              {recentOrders.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Henüz sipariş yok</p>
              ) : (
                <div className="space-y-4">
                  {recentOrders.slice(0, 5).map((order: Order) => (
                    <Link
                      key={order.id}
                      href={`/dashboard/orders/${order.id}`}
                      className="flex items-center justify-between p-4 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div>
                        <h4 className="font-medium">{order.event.title}</h4>
                        <p className="text-sm text-gray-500">
                          {order.orderNumber} • {order.items.length} bilet
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">{order.totalAmount.toLocaleString("tr-TR")} TL</div>
                        <div className="text-sm text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString("tr-TR")}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <div className="mt-4 text-center">
                <Link href="/dashboard/orders" className="text-blue-600 hover:underline text-sm">
                  Tüm siparişleri gör →
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}