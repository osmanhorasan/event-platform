"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui";
import { ordersApi, type Order } from "@/lib/api";
import { ProtectedRoute } from "@/components/auth/protected-route";

function OrdersContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    ordersApi
      .findAll(page, 10)
      .then((res) => {
        setOrders(res.orders);
        setTotalPages(res.totalPages);
      })
      .finally(() => setLoading(false));
  }, [page]);

  const statusColors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    CONFIRMED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    CANCELLED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    REFUNDED: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
  };

  const statusLabels: Record<string, string> = {
    PENDING: "Beklemede",
    CONFIRMED: "Onaylandı",
    CANCELLED: "İptal",
    REFUNDED: "İade",
  };

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="text-3xl font-bold">Biletlerim</h1>

        {loading ? (
          <div className="py-12 text-center text-gray-500">Yükleniyor...</div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">Henüz biletiniz bulunmuyor.</p>
              <a
                href="/events"
                className="mt-4 inline-block text-blue-600 hover:underline"
              >
                Etkinliklere Göz Atın →
              </a>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardContent className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="text-lg font-semibold">
                        {order.event.title}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Sipariş No: {order.orderNumber}
                      </p>
                      <p className="text-sm text-gray-500">
                        Tarih:{" "}
                        {new Date(order.createdAt).toLocaleDateString("tr-TR")}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                          statusColors[order.status] || ""
                        }`}
                      >
                        {statusLabels[order.status] || order.status}
                      </span>
                      <p className="mt-2 text-xl font-bold">
                        {Number(order.totalAmount).toFixed(2)} ₺
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 border-t pt-4">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Biletler:
                    </p>
                    <div className="mt-2 space-y-1">
                      {order.items.map((item) => (
                        <p key={item.id} className="text-sm text-gray-500">
                          {item.ticketType.name} x {item.quantity} (
                          {Number(item.unitPrice).toFixed(2)} ₺/adet)
                        </p>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded border px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-gray-800"
                >
                  Önceki
                </button>
                <span className="text-sm text-gray-500">
                  Sayfa {page} / {totalPages}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded border px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-gray-800"
                >
                  Sonraki
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default function MyTicketsPage() {
  return (
    <ProtectedRoute>
      <OrdersContent />
    </ProtectedRoute>
  );
}
