"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from "@repo/ui";
import { organizationsApi } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { ProtectedRoute } from "@/components/auth/protected-route";

function BecomeOrganizerContent() {
  const { user } = useAuth();
  const [companyName, setCompanyName] = useState("");
  const [taxId, setTaxId] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [applications, setApplications] = useState<
    { id: string; companyName: string; status: string; createdAt: string }[]
  >([]);

  useEffect(() => {
    organizationsApi
      .myApplications()
      .then(setApplications)
      .catch(() => {});
  }, []);

  const submit = async () => {
    if (!companyName.trim()) {
      setError("Sirket / organizasyon adi zorunlu");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await organizationsApi.apply({
        companyName: companyName.trim(),
        taxId: taxId.trim() || undefined,
        phone: phone.trim() || undefined,
        message: message.trim() || undefined,
      });
      setSuccess(true);
      const apps = await organizationsApi.myApplications();
      setApplications(apps);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Basvuru gonderilemedi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-xl space-y-6">
        <div>
          <Link href="/" className="text-sm text-blue-600 hover:underline">
            Ana sayfa
          </Link>
          <h1 className="mt-2 text-3xl font-bold">Organizator Ol</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Basvurunuz admin onayindan sonra dashboard erisimi acilir. Hos geldiniz,{" "}
            {user?.firstName || user?.email}.
          </p>
        </div>

        {applications.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Basvurulariniz</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {applications.map((a) => (
                <div key={a.id} className="flex justify-between border-b py-2 last:border-0">
                  <span>{a.companyName}</span>
                  <span className="font-medium">{a.status}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {!success ? (
          <Card>
            <CardHeader>
              <CardTitle>Basvuru formu</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                placeholder="Sirket / unvan"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
              <Input
                placeholder="VKN (opsiyonel)"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
              />
              <Input
                placeholder="Telefon"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <textarea
                className="w-full rounded-md border px-3 py-2 text-sm dark:bg-gray-950"
                rows={4}
                placeholder="Kisa aciklama"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button className="w-full" onClick={submit} disabled={loading}>
                {loading ? "Gonderiliyor..." : "Basvuru Gonder"}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <p className="rounded-lg border border-green-200 bg-green-50 p-4 text-green-800">
            Basvurunuz alindi. Onaylandiginda e-posta / dashboard ile bilgilendirileceksiniz.
          </p>
        )}
      </div>
    </main>
  );
}

export default function BecomeOrganizerPage() {
  return (
    <ProtectedRoute>
      <BecomeOrganizerContent />
    </ProtectedRoute>
  );
}
