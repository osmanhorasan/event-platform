"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@repo/ui";
import { downloadOrderTicket, organizerApi, type Order } from "@/lib/api";
import { DashboardLayout } from "@/components/DashboardLayout";
import { statusColors, statusLabels } from "@/lib/constants";

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) {
      router.push("/login");
      return;
    }

    organizerApi
      .getOrder(orderId)
      .then(setOrder)
      .catch((err) => setError(err instanceof Error ? err.message : "Hata"))
      .finally(() => setLoading(false));
  }, [orderId, router]);

  const exportTicket = async (format: "pdf" | "html") => {
    if (!order) return;
    setExporting(true);
    try {
      await downloadOrderTicket(order.id, order.orderNumber, format);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export başarısız");
    } finally {
      setExporting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Sipariş Detayı</h1>
          <Link href="/dashboard/orders">
            <Button variant="outline">Geri</Button>
          </Link>
        </div>

        {loading && <p className="text-gray-500">Yükleniyor...</p>}
        {error && <p className="text-red-500">{error}</p>}

        {order && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-4">
                <span>{order.orderNumber}</span>
                <span className={`rounded px-2 py-1 text-sm ${statusColors[order.status] || ""}`}>
                  {statusLabels[order.status] || order.status}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                <span className="text-gray-500">Etkinlik: </span>
                {order.event.title}
              </p>
              <p>
                <span className="text-gray-500">Müşteri: </span>
                {order.user
                  ? `${order.user.firstName || ""} ${order.user.lastName || ""} (${order.user.email})`
                  : "-"}
              </p>
              <p>
                <span className="text-gray-500">Toplam: </span>
                {Number(order.totalAmount).toFixed(2)} {order.currency || "TRY"}
              </p>
              <p>
                <span className="text-gray-500">Ödeme: </span>
                {order.paymentMethod || "-"}
              </p>

              <div className="border-t pt-4">
                <h3 className="font-medium mb-2">Kalemler</h3>
                <ul className="space-y-1 text-sm">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.ticketType.name} x{item.quantity} —{" "}
                      {Number(item.totalPrice).toFixed(2)} ₺
                    </li>
                  ))}
                </ul>
              </div>

              {order.status === "CONFIRMED" && (
                <div className="flex gap-2 pt-2">
                  <Button disabled={exporting} onClick={() => exportTicket("pdf")}>
                    PDF indir
                  </Button>
                  <Button variant="outline" disabled={exporting} onClick={() => exportTicket("html")}>
                    HTML indir
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
