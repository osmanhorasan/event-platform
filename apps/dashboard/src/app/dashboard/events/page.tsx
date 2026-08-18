"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@repo/ui";
import { organizerApi, type Event } from "@/lib/api";

export default function EventsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) {
      router.push("/login");
      return;
    }

    organizerApi
      .getEvents(page, 20)
      .then((res) => {
        setEvents(res.events);
        setTotalPages(res.totalPages);
      })
      .catch(() => router.push("/login"))
      .finally(() => setLoading(false));
  }, [page, router]);

  const statusColors: Record<string, string> = {
    DRAFT: "bg-gray-100 text-gray-800",
    PUBLISHED: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
    COMPLETED: "bg-blue-100 text-blue-800",
  };

  const statusLabels: Record<string, string> = {
    DRAFT: "Taslak",
    PUBLISHED: "Yayında",
    CANCELLED: "İptal",
    COMPLETED: "Tamamlandı",
  };

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Etkinliklerim</h1>
          <div className="flex gap-2">
            <Link href="/dashboard/events/new">
              <Button>+ Yeni Etkinlik</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline">Dashboard</Button>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-500">Yükleniyor...</div>
        ) : events.length === 0 ? (
          <div className="rounded-xl border py-12 text-center">
            <p className="text-gray-500">Henüz etkinliğiniz yok.</p>
            <Link href="/dashboard/events/new" className="mt-4 inline-block text-blue-600 hover:underline">
              İlk etkinliğinizi oluşturun →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <div key={event.id} className="flex items-center justify-between rounded-xl border p-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{event.title}</h3>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[event.status] || ""}`}>
                      {statusLabels[event.status] || event.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {new Date(event.date).toLocaleDateString("tr-TR")} • {event.category?.name}
                    {event.venue && ` • ${event.venue.name}`}
                  </p>
                  <p className="text-sm text-gray-500">
                    {event.ticketTypes?.length || 0} bilet tipi • {event._count?.orders || 0} sipariş
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/dashboard/events/${event.id}`}>
                    <Button variant="outline" size="sm">Düzenle</Button>
                  </Link>
                </div>
              </div>
            ))}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Önceki
                </Button>
                <span className="text-sm text-gray-500">Sayfa {page} / {totalPages}</span>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                  Sonraki
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
