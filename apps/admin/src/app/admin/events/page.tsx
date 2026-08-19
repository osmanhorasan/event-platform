"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi, Event, EventListResponse } from "@/lib/api";

export default function AdminEventsPage() {
  const router = useRouter();
  const [data, setData] = useState<EventListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) { router.push("/login"); return; }
    const parsed = JSON.parse(user);
    if (parsed.role !== "ADMIN") { router.push("/login"); return; }
    loadEvents();
  }, [page, statusFilter]);

  async function loadEvents() {
    setLoading(true);
    try {
      const result = await adminApi.getEvents(page, 20, statusFilter || undefined, search || undefined);
      setData(result);
    } catch { /* empty */ }
    setLoading(false);
  }

  async function handleStatusChange(id: string, status: string) {
    try {
      await adminApi.updateEventStatus(id, status);
      loadEvents();
    } catch { /* empty */ }
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" });
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Etkinlik Yonetimi</h1>
          <a href="/" className="text-sm text-blue-600 hover:underline">Ana Sayfa</a>
        </div>

        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Etkinlik ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadEvents()}
            className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">Tum Durumlar</option>
            <option value="DRAFT">Taslak</option>
            <option value="PUBLISHED">Yayinda</option>
            <option value="CANCELLED">Iptal</option>
            <option value="COMPLETED">Tamamlandi</option>
          </select>
        </div>

        {loading ? (
          <p className="text-gray-500">Yukleniyor...</p>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left">Etkinlik</th>
                  <th className="px-4 py-3 text-left">Tarih</th>
                  <th className="px-4 py-3 text-left">Kategori</th>
                  <th className="px-4 py-3 text-left">Organizator</th>
                  <th className="px-4 py-3 text-left">Durum</th>
                  <th className="px-4 py-3 text-left">Siparis</th>
                  <th className="px-4 py-3 text-left">Islem</th>
                </tr>
              </thead>
              <tbody>
                {data?.events.map((event: Event) => (
                  <tr key={event.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{event.title}</td>
                    <td className="px-4 py-3">{formatDate(event.date)}</td>
                    <td className="px-4 py-3">{event.category?.name ?? "-"}</td>
                    <td className="px-4 py-3">{event.organizer?.firstName} {event.organizer?.lastName}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                        event.status === "PUBLISHED" ? "bg-green-100 text-green-700" :
                        event.status === "DRAFT" ? "bg-yellow-100 text-yellow-700" :
                        event.status === "CANCELLED" ? "bg-red-100 text-red-700" :
                        "bg-blue-100 text-blue-700"
                      }`}>
                        {event.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{event._count?.orders ?? 0}</td>
                    <td className="px-4 py-3">
                      <select
                        value={event.status}
                        onChange={(e) => handleStatusChange(event.id, e.target.value)}
                        className="rounded border border-gray-300 px-2 py-1 text-xs"
                      >
                        <option value="DRAFT">Taslak</option>
                        <option value="PUBLISHED">Yayinla</option>
                        <option value="CANCELLED">Iptal Et</option>
                        <option value="COMPLETED">Tamamlandi</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data && data.totalPages > 1 && (
              <div className="flex justify-center gap-2 p-4">
                <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1 rounded border text-sm disabled:opacity-50">Onceki</button>
                <span className="px-3 py-1 text-sm text-gray-500">{page} / {data.totalPages}</span>
                <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className="px-3 py-1 rounded border text-sm disabled:opacity-50">Sonraki</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
