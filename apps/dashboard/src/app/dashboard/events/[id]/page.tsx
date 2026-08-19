"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { organizerApi, Event } from "@/lib/api";

export default function DashboardEventDetailPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) { router.push("/login"); return; }
    loadEvent();
  }, [eventId]);

  async function loadEvent() {
    try {
      const data = await organizerApi.getEventDetail(eventId);
      setEvent(data);
    } catch { router.push("/dashboard/events"); }
    setLoading(false);
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  if (loading) return <div className="p-6 text-center text-gray-500">Yukleniyor...</div>;
  if (!event) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <a href="/dashboard/events" className="text-sm text-blue-600 hover:underline">← Etkinliklerime Don</a>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold">{event.title}</h1>
              <p className="text-gray-500 text-sm mt-1">{event.category?.name} · {event.venue?.name ?? "Mekan belirtilmemis"}</p>
            </div>
            <span className={`px-3 py-1 rounded text-sm font-medium ${
              event.status === "PUBLISHED" ? "bg-green-100 text-green-700" :
              event.status === "DRAFT" ? "bg-yellow-100 text-yellow-700" :
              "bg-gray-100 text-gray-500"
            }`}>{event.status}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div><span className="text-gray-500">Tarih:</span> {formatDate(event.date)}</div>
            <div><span className="text-gray-500">Siparis Sayisi:</span> {event._count?.orders ?? 0}</div>
            <div><span className="text-gray-500">Kategori:</span> {event.category?.name ?? "-"}</div>
            <div><span className="text-gray-500">Mekan:</span> {event.venue?.name ?? "-"}</div>
          </div>

          {event.description && (
            <p className="text-gray-600 text-sm mb-6 border-t pt-4">{event.description}</p>
          )}

          <div className="border-t pt-4">
            <h2 className="font-semibold mb-3">Bilet Tipleri</h2>
            {event.ticketTypes && event.ticketTypes.length > 0 ? (
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left">Bilet Adi</th>
                    <th className="px-3 py-2 text-left">Fiyat</th>
                    <th className="px-3 py-2 text-left">Toplam</th>
                    <th className="px-3 py-2 text-left">Satilan</th>
                    <th className="px-3 py-2 text-left">Kalan</th>
                  </tr>
                </thead>
                <tbody>
                  {event.ticketTypes.map((tt) => (
                    <tr key={tt.id} className="border-t">
                      <td className="px-3 py-2 font-medium">{tt.name}</td>
                      <td className="px-3 py-2">{Number(tt.price).toLocaleString("tr-TR")} TL</td>
                      <td className="px-3 py-2">{tt.quantity}</td>
                      <td className="px-3 py-2">{tt.sold}</td>
                      <td className="px-3 py-2">{tt.quantity - tt.sold}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-gray-400 text-sm">Henuz bilet tipi eklenmemis.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
