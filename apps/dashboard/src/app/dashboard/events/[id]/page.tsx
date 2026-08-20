"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, Input, Button } from "@repo/ui";
import { organizerApi, eventsApi, categoriesApi, venuesApi, type Category, type Venue, type Event } from "@/lib/api";
import { DashboardLayout } from "@/components/DashboardLayout";

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;
  const [categories, setCategories] = useState<Category[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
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
    isFeatured: false,
    status: "DRAFT",
  });

  useEffect(() => {
    const load = async () => {
      const token = sessionStorage.getItem("accessToken");
      if (!token) { router.push("/login"); return; }

      try {
        const [event, cats, vens] = await Promise.all([
          organizerApi.getEventDetail(eventId),
          categoriesApi.findAll(),
          venuesApi.findAll(),
        ]);
        setForm({
          title: event.title,
          slug: event.slug,
          description: event.description || "",
          date: event.date ? new Date(event.date).toISOString().slice(0, 16) : "",
          dateEnd: event.dateEnd ? new Date(event.dateEnd).toISOString().slice(0, 16) : "",
          doorsOpen: event.doorsOpen ? new Date(event.doorsOpen).toISOString().slice(0, 16) : "",
          categoryId: event.categoryId,
          venueId: event.venueId || "",
          maxPerOrder: String(event.maxPerOrder),
          isFeatured: event.isFeatured,
          status: event.status,
        });
        setCategories(cats);
        setVenues(vens);
      } catch {
        router.push("/dashboard/events");
      }
    };
    load();
  }, [eventId, router]);

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  };

  const handleChange = (field: string, value: string | boolean) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "title") updated.slug = generateSlug(value as string);
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await eventsApi.update(eventId, {
        ...form,
        date: new Date(form.date).toISOString(),
        dateEnd: form.dateEnd ? new Date(form.dateEnd).toISOString() : undefined,
        doorsOpen: form.doorsOpen ? new Date(form.doorsOpen).toISOString() : undefined,
        maxPerOrder: parseInt(form.maxPerOrder, 10),
        venueId: form.venueId || undefined,
        isFeatured: form.isFeatured,
      });
      router.push("/dashboard/events");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Güncelleme başarısız");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-3xl font-bold">Etkinlik Düzenle</h1>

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
                <Input value={form.slug} onChange={(e) => handleChange("slug", e.target.value)} readOnly className="bg-gray-50 dark:bg-gray-800" />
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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) => handleChange("isFeatured", e.target.checked)}
                      className="rounded"
                    />
                    <span className="text-sm">Öne Çıkan Etkinlik</span>
                  </label>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Durum</label>
                  <select
                    value={form.status}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="DRAFT">Taslak</option>
                    <option value="PUBLISHED">Yayında</option>
                    <option value="CANCELLED">İptal</option>
                    <option value="COMPLETED">Tamamlandı</option>
                  </select>
                </div>
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
              )}

              <div className="flex gap-2">
                <Button type="submit" disabled={saving}>
                  {saving ? "Kaydediliyor..." : "Kaydet"}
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