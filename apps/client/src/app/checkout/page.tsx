"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from "@repo/ui";
import {
  ordersApi,
  couponsApi,
  paymentsApi,
  type PaymentProvider,
} from "@/lib/api";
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
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [providers, setProviders] = useState<PaymentProvider[]>([]);
  const [provider, setProvider] = useState<PaymentProvider | "">("");
  const [feePercent, setFeePercent] = useState(4);
  const [feeFixed, setFeeFixed] = useState(2);
  const [identityNumber, setIdentityNumber] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [iyzicoHtml, setIyzicoHtml] = useState<string | null>(null);
  const [kvkkConsent, setKvkkConsent] = useState(false);
  const [distanceSalesConsent, setDistanceSalesConsent] = useState(false);

  useEffect(() => {
    const data = sessionStorage.getItem("checkout");
    if (data) {
      setCheckoutData(JSON.parse(data));
    } else {
      router.push("/events");
    }

    paymentsApi
      .getProviders()
      .then((res) => {
        setProviders(res.providers);
        if (res.providers.length > 0) {
          setProvider(res.providers[0]);
        }
        if (res.platformFee) {
          setFeePercent(res.platformFee.percent);
          setFeeFixed(res.platformFee.fixed);
        }
      })
      .catch(() => {
        setProviders([]);
      });
  }, [router]);

  const handleValidateCoupon = async () => {
    if (!couponCode.trim() || !checkoutData) return;

    setCouponError("");
    setCouponDiscount(0);

    try {
      const result = await couponsApi.validate(couponCode, checkoutData.eventId);
      const value = Number(result.value);
      let discount = 0;
      if (result.type === "PERCENTAGE") {
        discount = checkoutData.totalAmount * (value / 100);
      } else {
        discount = value;
      }
      setCouponDiscount(Math.min(discount, checkoutData.totalAmount));
      setCouponError("");
    } catch (err: unknown) {
      setCouponError(err instanceof Error ? err.message : "Kupon geçersiz");
    }
  };

  const subtotal = Math.max(0, (checkoutData?.totalAmount || 0) - couponDiscount);
  const platformFee =
    Math.round((subtotal * (feePercent / 100) + feeFixed) * 100) / 100;
  const finalAmount = Math.round((subtotal + platformFee) * 100) / 100;

  const handlePayment = async () => {
    if (!checkoutData || loading) return;

    if (!provider) {
      setError("Ödeme sağlayıcısı yapılandırılmamış. Yöneticinize başvurun.");
      setShowConfirm(false);
      return;
    }

    if (!kvkkConsent || !distanceSalesConsent) {
      setError("KVKK ve mesafeli satış onayları zorunludur.");
      setShowConfirm(false);
      return;
    }

    if (!identityNumber.trim() || identityNumber.trim().length < 11) {
      setError("Geçerli bir TC kimlik numarası girin.");
      setShowConfirm(false);
      return;
    }

    if (!address.trim() || !city.trim()) {
      setError("Adres ve şehir zorunludur.");
      setShowConfirm(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const order = await ordersApi.create({
        eventId: checkoutData.eventId,
        items: checkoutData.items,
        couponCode: couponCode || undefined,
        paymentMethod: provider,
        kvkkConsent: true,
        distanceSalesConsent: true,
      });

      const payment = await paymentsApi.initiate({
        orderId: order.id,
        provider,
        currency: "TRY",
        buyer: {
          name: user?.firstName,
          surname: user?.lastName,
          phone: phone || undefined,
          identityNumber: identityNumber.trim(),
          address: address.trim(),
          city: city.trim(),
          country: "Turkey",
        },
      });

      sessionStorage.removeItem("checkout");

      if (payment.checkoutUrl) {
        window.location.href = payment.checkoutUrl;
        return;
      }

      if (payment.checkoutFormContent) {
        setIyzicoHtml(payment.checkoutFormContent);
        setShowConfirm(false);
        return;
      }

      router.push(`/checkout/success?orderId=${order.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Odeme sirasinda bir hata olustu");
    } finally {
      setLoading(false);
      setShowConfirm(false);
    }
  };

  if (iyzicoHtml) {
    return (
      <main className="min-h-screen p-6">
        <div className="mx-auto max-w-2xl space-y-4">
          <h1 className="text-2xl font-bold">3D Secure Ödeme</h1>
          <p className="text-sm text-gray-500">Ödeme bekleniyor — işlemi tamamlayın.</p>
          <div dangerouslySetInnerHTML={{ __html: iyzicoHtml }} />
        </div>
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
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-3">
              <p className="text-sm font-medium">Fatura / Alıcı bilgileri</p>
              <Input
                placeholder="TC Kimlik No"
                value={identityNumber}
                onChange={(e) => setIdentityNumber(e.target.value)}
                maxLength={11}
              />
              <Input
                placeholder="Telefon (opsiyonel)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Input
                placeholder="Adres"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <Input
                placeholder="Şehir"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            <div className="border-t pt-4 space-y-2">
              <p className="text-sm font-medium">Ödeme yöntemi</p>
              {providers.length === 0 ? (
                <p className="text-sm text-amber-600">
                  Aktif ödeme sağlayıcısı yok. API ortam değişkenlerini kontrol edin.
                </p>
              ) : (
                <div className="flex gap-2">
                  {providers.map((p) => (
                    <Button
                      key={p}
                      type="button"
                      variant={provider === p ? "default" : "outline"}
                      onClick={() => setProvider(p)}
                    >
                      {p === "iyzico" ? "Iyzico" : "Stripe"}
                    </Button>
                  ))}
                </div>
              )}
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

            <div className="border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Ara toplam</span>
                <span>{subtotal.toFixed(2)} ₺</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Hizmet bedeli (%{feePercent} + {feeFixed.toFixed(2)} ₺)</span>
                <span>{platformFee.toFixed(2)} ₺</span>
              </div>
              <div className="flex items-center justify-between text-lg font-bold pt-2">
                <span>Toplam</span>
                <span className="text-green-600">{finalAmount.toFixed(2)} ₺</span>
              </div>
            </div>

            <div className="border-t pt-4 space-y-3 text-sm">
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={kvkkConsent}
                  onChange={(e) => setKvkkConsent(e.target.checked)}
                />
                <span>
                  <Link href="/privacy" className="text-blue-600 underline" target="_blank">
                    KVKK / Gizlilik
                  </Link>{" "}
                  metnini okudum, kişisel verilerimin işlenmesini onaylıyorum.
                </span>
              </label>
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={distanceSalesConsent}
                  onChange={(e) => setDistanceSalesConsent(e.target.checked)}
                />
                <span>
                  <Link href="/terms" className="text-blue-600 underline" target="_blank">
                    Mesafeli satış
                  </Link>{" "}
                  ve{" "}
                  <Link href="/refund-policy" className="text-blue-600 underline" target="_blank">
                    iade politikası
                  </Link>{" "}
                  koşullarını kabul ediyorum.
                </span>
              </label>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}

            <Button
              className="w-full"
              onClick={() => setShowConfirm(true)}
              disabled={loading || providers.length === 0 || !kvkkConsent || !distanceSalesConsent}
            >
              {loading ? "Isleniyor..." : "Odeme Yap"}
            </Button>
          </CardContent>
        </Card>

        {showConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4 shadow-xl dark:bg-gray-900">
              <h3 className="text-lg font-bold mb-2">Odeme Onayi</h3>
              <p className="text-gray-600 text-sm mb-4 dark:text-gray-300">
                <strong>{finalAmount.toFixed(2)} TL</strong> tutarını{" "}
                <strong>{provider}</strong> ile ödemek istediğinize emin misiniz?
              </p>
              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setShowConfirm(false)} disabled={loading}>
                  Iptal
                </Button>
                <Button onClick={handlePayment} disabled={loading}>
                  {loading ? "Isleniyor..." : "Onayla"}
                </Button>
              </div>
            </div>
          </div>
        )}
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
