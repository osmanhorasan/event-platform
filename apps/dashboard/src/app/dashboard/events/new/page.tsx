"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from "@repo/ui";
import { categoriesApi, venuesApi, eventsApi, type Category, type Venue } from "@/lib/api";
import { DashboardLayout } from "@/components/DashboardLayout";

export default function NewEventPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    slug: "",
    description: "",
    date: "",
    dateEnd: "",
    doorsOpen: "",
    categoryId: "",
    venueId: "",
    maxPerOrder: "10",
  });

  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) {
      router.push("/login");
      return;
    }

    Promise.all([
      categoriesApi.findAll().catch(() => []),
      fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"}/venues`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json()).then((r) => r.data || []).catch(() => []),
    ]).then(([cats, vens]) => {
      setCategories(cats);
      setVenues(vens);
    });
  }, [router]);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  };

  const handleChange = (field: string, value: string) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "title") {
        updated.slug = generateSlug(value);
      }
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token = sessionStorage.getItem("accessToken");
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"}/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          date: new Date(form.date).toISOString(),
          dateEnd: form.dateEnd ? new Date(form.dateEnd).toISOString() : undefined,
          doorsOpen: form.doorsOpen ? new Date(form.doorsOpen).toISOString() : undefined,
          maxPerOrder: parseInt(form.maxPerOrder, 10),
          venueId: form.venueId || undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || "Etkinlik oluşturulamadı");
      }

      router.push("/dashboard/events");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-3xl font-bold">Yeni Etkinlik Oluştur</h1>

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Etkinlik Adı *</label>
                <Input
                  value={form.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  placeholder="Etkinlik adını girin"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Slug</label>
                <Input value={form.slug} readOnly className="bg-gray-50 dark:bg-gray-800" />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Açıklama</label>
                <textarea
                  value={form.description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange("description", e.target.value)}
                  className="w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={4}
                  placeholder="Etkinlik açıklaması"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Tarih *</label>
                  <Input
                    type="datetime-local"
                    value={form.date}
                    onChange={(e) => handleChange("date", e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Bitiş Tarihi</label>
                  <Input
                    type="datetime-local"
                    value={form.dateEnd}
                    onChange={(e) => handleChange("dateEnd", e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Kapı Açılış</label>
                <Input
                  type="datetime-local"
                  value={form.doorsOpen}
                  onChange={(e) => handleChange("doorsOpen", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Kategori *</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => handleChange("categoryId", e.target.value)}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  >
                    <option value="">Kategori seçin</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Mekan</label>
                  <select
                    value={form.venueId}
                    onChange={(e) => handleChange("venueId", e.target.value)}
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="">Mekan seçin</option>
                    {venues.map((v) => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Sipariş Başına Maks Bilet</label>
                <Input
                  type="number"
                  value={form.maxPerOrder}
                  onChange={(e) => handleChange("maxPerOrder", e.target.value)}
                  min="1"
                  max="100"
                />
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
              )}

              <div className="flex gap-2">
                <Button type="submit" disabled={loading}>
                  {loading ? "Oluşturuluyor..." : "Etkinlik Oluştur"}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>
                  İptal
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}