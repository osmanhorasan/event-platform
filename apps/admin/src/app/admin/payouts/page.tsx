"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@repo/ui";
import { adminApi } from "@/lib/api";

type Payout = {
  id: string;
  amount: number;
  status: string;
  note?: string;
  createdAt: string;
  organization: { id: string; name: string; slug: string; balance: number };
};

type Org = {
  id: string;
  name: string;
  slug: string;
  plan: string;
  status: string;
  balance: number;
};

export default function PayoutsPage() {
  const router = useRouter();
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [p, o] = await Promise.all([
        adminApi.getPayouts(),
        adminApi.getOrganizations(),
      ]);
      setPayouts(p);
      setOrgs(o);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!sessionStorage.getItem("accessToken")) {
      router.push("/login");
      return;
    }
    load();
  }, [router]);

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Payout & Plan</h1>
          <Link href="/">
            <Button variant="outline">Geri</Button>
          </Link>
        </div>

        {loading ? (
          <p className="text-gray-500">Yukleniyor...</p>
        ) : (
          <>
            <section className="space-y-3">
              <h2 className="text-xl font-semibold">Payout kuyrugu</h2>
              {payouts.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
                  <div>
                    <p className="font-medium">{p.organization.name}</p>
                    <p className="text-sm text-gray-500">
                      {Number(p.amount).toFixed(2)} ₺ · {p.status}
                    </p>
                  </div>
                  {p.status === "PENDING" && (
                    <div className="flex gap-2">
                      <Button onClick={() => adminApi.markPayoutPaid(p.id).then(load)}>
                        Odendi
                      </Button>
                      <Button variant="outline" onClick={() => adminApi.rejectPayout(p.id).then(load)}>
                        Reddet
                      </Button>
                    </div>
                  )}
                </div>
              ))}
              {payouts.length === 0 && (
                <p className="text-sm text-gray-500">Payout talebi yok.</p>
              )}
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold">Organizasyon planlari</h2>
              {orgs.map((org) => (
                <div key={org.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
                  <div>
                    <p className="font-medium">{org.name}</p>
                    <p className="text-sm text-gray-500">
                      {org.plan} · {org.status} · bakiye {Number(org.balance).toFixed(2)} ₺
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {(["STARTER", "PRO", "ENTERPRISE"] as const).map((plan) => (
                      <Button
                        key={plan}
                        variant={org.plan === plan ? "default" : "outline"}
                        onClick={() => adminApi.setOrganizationPlan(org.id, plan).then(load)}
                      >
                        {plan}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
