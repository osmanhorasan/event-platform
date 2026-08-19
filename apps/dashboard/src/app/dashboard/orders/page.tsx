"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { organizerApi, OrderListResponse } from "@/lib/api";

export default function DashboardOrdersPage() {
  const router = useRouter();
  const [data, setData] = useState<OrderListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) { router.push("/login"); return; }
    loadOrders();
  }, [page]);

  async function loadOrders() {
    setLoading(true);
    try {
      const result = await organizerApi.getDashboard();
      setData({ orders: result.recentOrders, total: result.recentOrders.length, page: 1, limit: 20, totalPages: 1 });
    } catch { /* empty */ }
    setLoading(false);
  }

  function statusBadge(status: string) {
    const styles: Record<string, string> = {
      CONFIRMED: "bg-green-100 text-green-700",
      PENDING: "bg-yellow-100 text-yellow-700",
      CANCELLED: "bg-red-100 text-red-700",
      REFUNDED: "bg-gray-100 text-gray-500",
    };
    return <span className={`px-2 py-1 rounded text-xs font-medium ${styles[status] ?? "bg-gray-100"}`}>{status}</span>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Siparislerim</h1>
          <a href="/" className="text-sm text-blue-600 hover:underline">Ana Sayfa</a>
        </div>

        {loading ? (
          <p className="text-gray-500">Yukleniyor...</p>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left">Siparis No</th>
                  <th className="px-4 py-3 text-left">Etkinlik</th>
                  <th className="px-4 py-3 text-left">Musteri</th>
                  <th className="px-4 py-3 text-left">Tutar</th>
                  <th className="px-4 py-3 text-left">Durum</th>
                  <th className="px-4 py-3 text-left">Tarih</th>
                </tr>
              </thead>
              <tbody>
                {data?.orders.map((order) => (
                  <tr key={order.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs">{order.orderNumber}</td>
                    <td className="px-4 py-3">{order.event.title}</td>
                    <td className="px-4 py-3">{(order as Record<string, unknown>).user ? `${(order as Record<string, Record<string, string>>).user?.firstName} ${(order as Record<string, Record<string, string>>).user?.lastName}` : "-"}</td>
                    <td className="px-4 py-3">{Number(order.totalAmount).toLocaleString("tr-TR")} TL</td>
                    <td className="px-4 py-3">{statusBadge(order.status)}</td>
                    <td className="px-4 py-3">{new Date(order.createdAt).toLocaleDateString("tr-TR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
