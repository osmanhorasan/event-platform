"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Button, Card, CardContent } from "@repo/ui";

function CancelContent() {
  const params = useSearchParams();
  const message = params.get("message");

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="max-w-md w-full text-center">
        <CardContent className="space-y-4 p-8">
          <h2 className="text-2xl font-bold text-red-600">Ödeme tamamlanamadı</h2>
          <p className="text-gray-500">
            {message || "Ödeme iptal edildi veya başarısız oldu. Stok rezervasyonunuz kısa süre içinde serbest bırakılacak."}
          </p>
          <div className="flex gap-3 justify-center">
            <Link href="/events">
              <Button variant="outline">Etkinliklere dön</Button>
            </Link>
            <Link href="/events">
              <Button>Tekrar dene</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

export default function CheckoutCancelPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center">Yükleniyor...</main>}>
      <CancelContent />
    </Suspense>
  );
}
