"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, Button, Input } from "@repo/ui";
import { organizerApi, type Order, type OrderListResponse } from "@/lib/api";
import { DashboardLayout } from "@/components/DashboardLayout";
import { statusColors, statusLabels } from "@/lib/constants";

export default function OrdersPage() {
  const [data, setData] = useState<OrderListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [exporting, setExporting] = useState<string | null>(null);

  const fetchOrders = () => {
    setLoading(true);
    organizerApi
      .getAllOrders(page, 20, statusFilter || undefined)
      .then((res) => {
        setData(res);
        setTotalPages(res.totalPages);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, [page, statusFilter]);

  const handleExportPdf = async (orderId: string, orderNumber: string) => {
    setExporting(orderId);
    try {
      const response = await fetch(`/api/orders/${orderId}/ticket?format=pdf`, {
        credentials: "include",
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `bilet-${orderNumber}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("PDF export failed:", error);
    } finally {
      setExporting(null);
    }
  };

  const handleExportHtml = async (orderId: string, orderNumber: string) => {
    setExporting(orderId);
    try {
      const response = await fetch(`/api/orders/${orderId}/ticket?format=html`, {
        credentials: "include",
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `bilet-${orderNumber}.html`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("HTML export failed:", error);
    } finally {
      setExporting(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Siparişler</h1>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Input
            placeholder="Sipariş no veya etkinlik ara..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="max-w-sm"
            onKeyDown={(e) => e.key === "Enter" && fetchOrders()}
          />
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="rounded-md border border-gray-300 px-3 py-2 dark:border-gray-600"
          >
            <option value="">Tüm Durumlar</option>
            <option value="PENDING">Beklemede</option>
            <option value="CONFIRMED">Onaylandı</option>
            <option value="CANCELLED">İptal</option>
            <option value="REFUNDED">İade</option>
          </select>
        </div>

        {loading ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-500">Yükleniyor...</p>
            </CardContent>
          </Card>
        ) : data?.orders.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              Sipariş bulunamadı.
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium">Sipariş No</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Etkinlik</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Müşteri</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Biletler</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Tutar</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Durum</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Tarih</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {data?.orders.map((order: Order) => (
                      <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="px-4 py-4 font-mono text-sm">{order.orderNumber}</td>
                        <td className="px-4 py-4">
                          <div className="font-medium">{order.event.title}</div>
                          <div className="text-sm text-gray-500">{order.event.date ? new Date(order.event.date).toLocaleDateString("tr-TR") : "-"}</div>
                        </td>
                        <td className="px-4 py-4">{order.user?.firstName} {order.user?.lastName}</td>
                        <td className="px-4 py-4">
                          <div className="text-sm">{order.items.length} bilet</div>
                          <div className="text-xs text-gray-500">
                            {order.items.map(i => `${i.ticketType.name} x${i.quantity}`).join(", ")}
                          </div>
                        </td>
                        <td className="px-4 py-4 font-bold text-green-600">{order.totalAmount.toLocaleString("tr-TR")} TL</td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || "bg-gray-100 text-gray-800"}`}>
                            {statusLabels[order.status] || order.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString("tr-TR")}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <Link href={`/dashboard/orders/${order.id}`}>
                              <Button variant="outline" size="sm">Detay</Button>
                            </Link>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleExportPdf(order.id, order.orderNumber)}
                              disabled={exporting === order.id}
                            >
                              {exporting === order.id ? "PDF..." : "PDF"}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleExportHtml(order.id, order.orderNumber)}
                              disabled={exporting === order.id}
                            >
                              {exporting === order.id ? "HTML..." : "HTML"}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {data && totalPages > 1 && (
                <div className="flex items-center justify-between p-4 border-t">
                  <span className="text-sm text-gray-500">Sayfa {page} / {totalPages}</span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Önceki</Button>
                    <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Sonraki</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};