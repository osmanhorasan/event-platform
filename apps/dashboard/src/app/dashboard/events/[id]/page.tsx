"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, Input, Button } from "@repo/ui";
import { organizerApi, eventsApi, categoriesApi, venuesApi, ticketsApi, type Category, type Venue, type TicketType } from "@/lib/api";
import { DashboardLayout } from "@/components/DashboardLayout";

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;
  const [categories, setCategories] = useState<Category[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [ticketForm, setTicketForm] = useState({
    name: "",
    price: "",
    quantity: "",
    minPerOrder: "1",
    maxPerOrder: "10",
  });
  const [ticketSaving, setTicketSaving] = useState(false);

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
        const [event, cats, vens, ticketList] = await Promise.all([
          organizerApi.getEventDetail(eventId),
          categoriesApi.findAll(),
          venuesApi.findAll(),
          ticketsApi.findByEvent(eventId).catch(() => [] as TicketType[]),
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
        setTickets(ticketList.length ? ticketList : event.ticketTypes || []);
      } catch {
        router.push("/dashboard/events");
      }
    };
    load();
  }, [eventId, router]);

  const reloadTickets = async () => {
    const list = await ticketsApi.findByEvent(eventId);
    setTickets(list);
  };

  const handleAddTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketSaving(true);
    setError("");
    try {
      await ticketsApi.create(eventId, {
        name: ticketForm.name,
        price: Number(ticketForm.price),
        quantity: Number(ticketForm.quantity),
        minPerOrder: Number(ticketForm.minPerOrder) || 1,
        maxPerOrder: Number(ticketForm.maxPerOrder) || 10,
      });
      setTicketForm({ name: "", price: "", quantity: "", minPerOrder: "1", maxPerOrder: "10" });
      await reloadTickets();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Bilet tipi eklenemedi");
    } finally {
      setTicketSaving(false);
    }
  };

  const handleDeleteTicket = async (id: string) => {
    if (!confirm("Bu bilet tipini silmek istiyor musunuz?")) return;
    try {
      await ticketsApi.remove(id);
      await reloadTickets();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Bilet tipi silinemedi");
    }
  };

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

        <Card>
          <CardHeader>
            <CardTitle>Bilet Tipleri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {tickets.length === 0 ? (
              <p className="text-sm text-gray-500">Henüz bilet tipi yok. Satış için en az bir tip ekleyin.</p>
            ) : (
              <ul className="space-y-2">
                {tickets.map((t) => (
                  <li key={t.id} className="flex items-center justify-between rounded border px-3 py-2 text-sm">
                    <span>
                      {t.name} — {Number(t.price).toFixed(2)} ₺ · {t.sold}/{t.quantity} satıldı
                    </span>
                    <Button type="button" variant="outline" onClick={() => handleDeleteTicket(t.id)}>
                      Sil
                    </Button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleAddTicket} className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t pt-4">
              <Input
                placeholder="Bilet adı"
                value={ticketForm.name}
                onChange={(e) => setTicketForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
              <Input
                type="number"
                step="0.01"
                placeholder="Fiyat"
                value={ticketForm.price}
                onChange={(e) => setTicketForm((p) => ({ ...p, price: e.target.value }))}
                required
              />
              <Input
                type="number"
                placeholder="Adet"
                value={ticketForm.quantity}
                onChange={(e) => setTicketForm((p) => ({ ...p, quantity: e.target.value }))}
                required
              />
              <Input
                type="number"
                placeholder="Max / sipariş"
                value={ticketForm.maxPerOrder}
                onChange={(e) => setTicketForm((p) => ({ ...p, maxPerOrder: e.target.value }))}
              />
              <Button type="submit" disabled={ticketSaving} className="sm:col-span-2">
                {ticketSaving ? "Ekleniyor..." : "Bilet Tipi Ekle"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}