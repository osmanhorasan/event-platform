"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Button, Card, CardContent } from "@repo/ui";

function SuccessContent() {
  const params = useSearchParams();
  const orderId = params.get("orderId");

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="max-w-md w-full text-center">
        <CardContent className="space-y-4 p-8">
          <h2 className="text-2xl font-bold text-green-600">Ödeme başarılı</h2>
          <p className="text-gray-500">
            Siparişiniz onaylandı. Biletleriniz hesabınıza tanımlandı.
          </p>
          {orderId && (
            <p className="text-xs text-gray-400">Sipariş: {orderId}</p>
          )}
          <Link href="/my-tickets">
            <Button>Biletlerime git</Button>
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center">Yükleniyor...</main>}>
      <SuccessContent />
    </Suspense>
  );
}
