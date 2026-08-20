"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@repo/ui";

type Plugin = {
  id: string;
  name: string;
  slug: string;
  description: string;
  version: string;
  type: string;
  isActive: boolean;
};

export default function PluginsPage() {
  const router = useRouter();
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPlugins = async () => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"}/admin/plugins`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const result = await response.json();
      setPlugins(result.data || []);
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlugins();
  }, [router]);

  const handleToggle = async (pluginId: string) => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) return;

    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"}/admin/plugins/${pluginId}/toggle`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      fetchPlugins();
    } catch {}
  };

  const typeLabels: Record<string, string> = {
    PAYMENT: "Ödeme",
    SEATMAP: "Koltuk Haritası",
    SMS: "SMS",
    EMAIL: "E-posta",
    EVENT_TYPE: "Etkinlik Türü",
  };

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Plugin Yönetimi</h1>
          <Button variant="outline" onClick={() => router.push("/")}>Geri</Button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-500">Yükleniyor...</div>
        ) : plugins.length === 0 ? (
          <div className="rounded-xl border py-12 text-center">
            <p className="text-gray-500">Henüz plugin bulunmuyor.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {plugins.map((plugin) => (
              <div key={plugin.id} className="flex items-center justify-between rounded-xl border p-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{plugin.name}</h3>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                      {typeLabels[plugin.type] || plugin.type}
                    </span>
                    <span className="text-xs text-gray-400">v{plugin.version}</span>
                  </div>
                  <p className="text-sm text-gray-500">{plugin.description}</p>
                  <p className="text-xs text-gray-400">
                    Slug: {plugin.slug} · DB kayıt durumu (runtime ödeme PaymentsModule üzerinden)
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    plugin.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                  }`}>
                    {plugin.isActive ? "Kayıtta aktif" : "Kayıtta pasif"}
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => handleToggle(plugin.id)}
                  >
                    {plugin.isActive ? "Pasife al" : "Aktife al"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
