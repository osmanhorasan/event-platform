"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui";
import { organizerApi, type OrganizerReports, type Event } from "@/lib/api";
import { DashboardLayout } from "@/components/DashboardLayout";

interface RevenueDataPoint {
  date: string;
  revenue: number;
  orders: number;
}

export default function ReportsPage() {
  const [reports, setReports] = useState<OrganizerReports | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ start: "", end: "" });

  useEffect(() => {
    const load = async () => {
      const params = new URLSearchParams();
      if (dateRange.start) params.set("startDate", dateRange.start);
      if (dateRange.end) params.set("endDate", dateRange.end);
      const query = params.toString();
      try {
        const data = await organizerApi.getReports(dateRange.start || undefined, dateRange.end || undefined);
        setReports(data);
      } catch (e) {}
      setLoading(false);
    };
    load();
  }, [dateRange]);

  const formatCurrency = (amount: number) => amount.toLocaleString("tr-TR") + " TL";

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  const byEvent = reports?.byEvent || [];
  const byDate = (reports?.byDate || []) as RevenueDataPoint[];

  const stats = {
    totalEvents: byEvent.length,
    publishedEvents: byEvent.length,
    totalOrders: reports?.totalOrders || 0,
    totalRevenue: reports?.totalRevenue || 0,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Raporlar</h1>
          <div className="flex gap-4">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange((p) => ({ ...p, start: e.target.value }))}
              className="rounded border px-3 py-2"
            />
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange((p) => ({ ...p, end: e.target.value }))}
              className="rounded border px-3 py-2"
            />
          </div>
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
              <CardTitle>Etkinliklere Göre Satış</CardTitle>
            </CardHeader>
            <CardContent>
              {byEvent.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Veri yok</p>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {byEvent.map((item, i) => (
                    <div key={item.event.id} className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                      <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-xs font-bold text-blue-700 dark:text-blue-300">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{item.event.title}</div>
                        <div className="text-xs text-gray-500">{item.orders} sipariş • {item.revenue.toLocaleString("tr-TR")} TL</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">{item.revenue.toLocaleString("tr-TR")} TL</div>
                        <div className="text-xs text-gray-500">{item.orders} sipariş</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Günlük Gelir Trendi</CardTitle>
            </CardHeader>
            <CardContent>
              {byDate.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Veri yok</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {byDate.map((point) => {
                    const maxRevenue = Math.max(...byDate.map((d) => d.revenue), 1);
                    const width = Math.max(4, Math.round((point.revenue / maxRevenue) * 100));
                    return (
                      <div key={point.date} className="space-y-1">
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>{point.date}</span>
                          <span>
                            {point.revenue.toLocaleString("tr-TR")} TL · {point.orders} sipariş
                          </span>
                        </div>
                        <div className="h-2 rounded bg-gray-100 dark:bg-gray-800">
                          <div
                            className="h-2 rounded bg-blue-600"
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>En Çok Satan Etkinlikler</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b">
                  <tr>
                    <th className="px-4 py-2 text-left">#</th>
                    <th className="px-4 py-2 text-left">Etkinlik</th>
                    <th className="px-4 py-2 text-left">Sipariş</th>
                    <th className="px-4 py-2 text-left">Gelir</th>
                    <th className="px-4 py-2 text-left">Bilet/Sipariş</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {byEvent.slice(0, 10).map((item, i) => (
                    <tr key={item.event.id}>
                      <td className="px-4 py-3 font-bold">{i + 1}</td>
                      <td className="px-4 py-3 font-medium">{item.event.title}</td>
                      <td className="px-4 py-3">{item.orders}</td>
                      <td className="px-4 py-3 font-bold text-green-600">{item.revenue.toLocaleString("tr-TR")} TL</td>
                      <td className="px-4 py-3 text-gray-500">
                        {item.orders > 0 ? (item.revenue / item.orders).toFixed(2) : 0} TL
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </CardContent>
          </Card>
        </div>
    </DashboardLayout>
  );
}

function formatCurrency(amount: number) {
  return amount.toLocaleString("tr-TR") + " TL";
}