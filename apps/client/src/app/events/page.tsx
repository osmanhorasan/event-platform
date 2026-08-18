"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from "@repo/ui";
import { eventsApi, categoriesApi, type Event, type Category } from "@/lib/api";

function EventCard({ event }: { event: Event }) {
  const date = new Date(event.date);
  const minPrice = event.ticketTypes?.length
    ? Math.min(...event.ticketTypes.map((t) => Number(t.price)))
    : 0;

  return (
    <Link href={`/events/${event.id}`}>
      <Card className="cursor-pointer transition-shadow hover:shadow-md">
        <div className="aspect-video w-full rounded-t-xl bg-gray-200 dark:bg-gray-700">
          {event.imageUrl && (
            <img
              src={event.imageUrl}
              alt={event.title}
              className="h-full w-full rounded-t-xl object-cover"
            />
          )}
        </div>
        <CardContent className="space-y-2 p-4">
          <div className="flex items-center gap-2">
            {event.category && (
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                {event.category.name}
              </span>
            )}
            {event.isFeatured && (
              <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                Öne Çıkan
              </span>
            )}
          </div>
          <h3 className="text-lg font-semibold">{event.title}</h3>
          <p className="text-sm text-gray-500">
            {date.toLocaleDateString("tr-TR", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
            {event.venue && ` • ${event.venue.name}`}
          </p>
          <div className="flex items-center justify-between pt-2">
            <span className="text-lg font-bold text-green-600">
              {minPrice > 0 ? `${minPrice.toFixed(2)} ₺` : "Ücretsiz"}
            </span>
            <Button size="sm">Bilet Al</Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    categoriesApi.findAll().then(setCategories);
  }, []);

  useEffect(() => {
    setLoading(true);
    eventsApi
      .findAll({
        categoryId: selectedCategory || undefined,
        search: search || undefined,
        page,
        limit: 12,
        status: "PUBLISHED",
      })
      .then((res) => {
        setEvents(res.events);
        setTotalPages(res.totalPages);
      })
      .finally(() => setLoading(false));
  }, [selectedCategory, search, page]);

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Etkinlikler</h1>
          <p className="mt-1 text-gray-500">Tüm etkinlikleri keşfedin</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Input
            placeholder="Etkinlik ara..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="max-w-sm"
          />
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setSelectedCategory("");
                setPage(1);
              }}
              className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                !selectedCategory
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              }`}
            >
              Tümü
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setPage(1);
                }}
                className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                  selectedCategory === cat.id
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                }`}
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-500">Yükleniyor...</div>
        ) : events.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            Etkinlik bulunamadı.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Önceki
            </Button>
            <span className="text-sm text-gray-500">
              Sayfa {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Sonraki
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
