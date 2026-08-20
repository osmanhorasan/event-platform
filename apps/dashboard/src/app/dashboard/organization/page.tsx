"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from "@repo/ui";
import { organizationsApi, type Organization } from "@/lib/api";
import { DashboardLayout } from "@/components/DashboardLayout";

export default function OrganizationPage() {
  const router = useRouter();
  const [org, setOrg] = useState<Organization | null>(null);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payoutAmount, setPayoutAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [taxId, setTaxId] = useState("");
  const [legalName, setLegalName] = useState("");
  const [billingEmail, setBillingEmail] = useState("");

  const load = () => {
    organizationsApi
      .getMine()
      .then((res) => {
        if (!res) {
          setError("Organizasyon bulunamadi. Admin onayini bekleyin veya basvuru yapin.");
          return;
        }
        setOrg(res.organization);
        setRole(res.membershipRole);
        setTaxId(res.organization.taxId || "");
        setLegalName(res.organization.legalName || "");
        setBillingEmail(res.organization.billingEmail || "");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Yuklenemedi"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) {
      router.push("/login");
      return;
    }
    load();
  }, [router]);

  const saveProfile = async () => {
    if (!org) return;
    setSaving(true);
    setError("");
    try {
      const updated = await organizationsApi.updateMine({
        taxId: taxId || undefined,
        legalName: legalName || undefined,
        billingEmail: billingEmail || undefined,
      });
      setOrg({ ...org, ...updated });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Kaydedilemedi");
    } finally {
      setSaving(false);
    }
  };

  const requestPayout = async () => {
    const amount = Number(payoutAmount);
    if (!amount || amount <= 0) {
      setError("Gecerli bir tutar girin");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await organizationsApi.requestPayout(amount);
      setPayoutAmount("");
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Payout talebi basarisiz");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className="text-3xl font-bold">Organizasyon</h1>

        {loading ? (
          <p className="text-gray-500">Yukleniyor...</p>
        ) : error && !org ? (
          <p className="text-red-500">{error}</p>
        ) : org ? (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-gray-500">Plan</p>
                  <p className="text-2xl font-bold">{org.plan}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {org.monthlyEventLimit}/ay etkinlik · {org.maxActiveEvents} aktif
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-gray-500">Durum</p>
                  <p className="text-2xl font-bold">{org.status}</p>
                  <p className="mt-1 text-xs text-gray-500">Rol: {role}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-gray-500">Bakiye</p>
                  <p className="text-2xl font-bold text-green-600">
                    {Number(org.balance).toFixed(2)} ₺
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>{org.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-500">Slug: {org.slug}</p>
                <Input placeholder="Unvan" value={legalName} onChange={(e) => setLegalName(e.target.value)} />
                <Input placeholder="VKN" value={taxId} onChange={(e) => setTaxId(e.target.value)} />
                <Input
                  placeholder="Fatura e-posta"
                  value={billingEmail}
                  onChange={(e) => setBillingEmail(e.target.value)}
                />
                <Button onClick={saveProfile} disabled={saving}>
                  Kaydet
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Odeme talebi (payout)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-500">
                  Manuel banka havalesi. Admin onayinda &quot;ödendi&quot; isaretler. Dashboard notu:
                  iadeler admin panelinden islenir.
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Tutar (TRY)"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                  />
                  <Button onClick={requestPayout} disabled={saving}>
                    Talep et
                  </Button>
                </div>
                {org.payouts && org.payouts.length > 0 && (
                  <div className="space-y-2 text-sm">
                    {org.payouts.map((p) => (
                      <div key={p.id} className="flex justify-between border-b py-2">
                        <span>{Number(p.amount).toFixed(2)} ₺</span>
                        <span>{p.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {error && <p className="text-sm text-red-500">{error}</p>}
          </>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
