"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from "@repo/ui";
import { ordersApi, couponsApi, type TicketType } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { ProtectedRoute } from "@/components/auth/protected-route";

type CheckoutItem = {
  ticketTypeId: string;
  quantity: number;
};

type CheckoutData = {
  eventId: string;
  eventTitle: string;
  items: CheckoutItem[];
  totalAmount: number;
};

function CheckoutContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState<number>(0);
  const [couponId, setCouponId] = useState<string | null>(null);
  const [couponError, setCouponError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const data = sessionStorage.getItem("checkout");
    if (data) {
      setCheckoutData(JSON.parse(data));
    } else {
      router.push("/events");
    }
  }, [router]);

  const handleValidateCoupon = async () => {
    if (!couponCode.trim() || !checkoutData) return;

    setCouponError("");
    setCouponDiscount(0);
    setCouponId(null);

    try {
      const result = await couponsApi.validate(couponCode, checkoutData.eventId);
      let discount = 0;

      if (result.type === "PERCENTAGE") {
        discount = checkoutData.totalAmount * (result.value / 100);
      } else {
        discount = result.value;
      }

      setCouponDiscount(discount);
      setCouponId(result.id);
    } catch (err: unknown) {
      setCouponError(err instanceof Error ? err.message : "Kupon geçersiz");
    }
  };

  const finalAmount = Math.max(0, (checkoutData?.totalAmount || 0) - couponDiscount);

  const handlePayment = async () => {
    if (!checkoutData) return;

    setLoading(true);
    setError("");

    try {
      const order = await ordersApi.create({
        eventId: checkoutData.eventId,
        items: checkoutData.items,
        couponCode: couponCode || undefined,
        paymentMethod: "mock",
      });

      sessionStorage.removeItem("checkout");
      setSuccess(true);

      setTimeout(() => {
        router.push("/my-tickets");
      }, 2000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ödeme sırasında bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Card className="max-w-md text-center">
          <CardContent className="space-y-4 p-8">
            <div className="text-6xl">✓</div>
            <h2 className="text-2xl font-bold text-green-600">Ödeme Başarılı!</h2>
            <p className="text-gray-500">
              Biletleriniz başarıyla satın alındı. Biletlerinize yönlendiriliyorsunuz...
            </p>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (!checkoutData) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Yükleniyor...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-3xl font-bold">Ödeme</h1>

        <Card>
          <CardHeader>
            <CardTitle>Sipariş Özeti</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-medium">{checkoutData.eventTitle}</h3>
            </div>

            <div className="space-y-2">
              {checkoutData.items.map((item, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span>
                    Bilet #{index + 1} x {item.quantity}
                  </span>
                  <span>
                    {((checkoutData.totalAmount / checkoutData.items.reduce((s, i) => s + i.quantity, 0)) * item.quantity).toFixed(2)} ₺
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Kupon kodu"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                />
                <Button variant="outline" onClick={handleValidateCoupon}>
                  Uygula
                </Button>
              </div>
              {couponError && (
                <p className="mt-1 text-sm text-red-500">{couponError}</p>
              )}
              {couponDiscount > 0 && (
                <p className="mt-1 text-sm text-green-600">
                  Kupon indirimi: -{couponDiscount.toFixed(2)} ₺
                </p>
              )}
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between text-lg font-bold">
                <span>Toplam</span>
                <span className="text-green-600">{finalAmount.toFixed(2)} ₺</span>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}

            <Button
              className="w-full"
              onClick={handlePayment}
              disabled={loading}
            >
              {loading ? "İşleniyor..." : "Ödemeyi Tamamla"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute>
      <CheckoutContent />
    </ProtectedRoute>
  );
}
