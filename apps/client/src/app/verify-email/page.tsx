"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button, Card, CardContent } from "@repo/ui";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Dogrulama baglantisi gecersiz.");
      return;
    }

    async function verify() {
      try {
        const res = await fetch(`${API_URL}/auth/verify-email`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });

        const body = await res.json();

        if (!res.ok || !body.success) {
          throw new Error(body.error?.message ?? "Dogrulama basarisiz.");
        }

        setStatus("success");
        setMessage("E-posta adresiniz basariyla dogrulandi!");
        setTimeout(() => router.push("/"), 3000);
      } catch (err: unknown) {
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "Dogrulama basarisiz.");
      }
    }

    verify();
  }, [token, router]);

  if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
        <Card className="w-full max-w-md">
          <CardContent className="space-y-4 p-8 text-center">
            <div className="text-6xl">⏳</div>
            <h2 className="text-2xl font-bold">E-posta Dogrulaniyor...</h2>
            <p className="text-gray-500">Lutfen bekleyin.</p>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <Card className="w-full max-w-md">
        <CardContent className="space-y-4 p-8 text-center">
          <div className="text-6xl">{status === "success" ? "✓" : "✗"}</div>
          <h2 className={`text-2xl font-bold ${status === "success" ? "text-green-600" : "text-red-600"}`}>
            {status === "success" ? "Dogrulama Basarili" : "Dogrulama Basarisiz"}
          </h2>
          <p className="text-gray-500">{message}</p>
          <Link href="/">
            <Button variant="outline" className="w-full">Ana sayfaya don</Button>
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Yukleniyor...</div>}>
      <VerifyEmailForm />
    </Suspense>
  );
}
