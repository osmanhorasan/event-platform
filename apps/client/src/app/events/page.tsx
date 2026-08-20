"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button, Card, CardContent, Input } from "@repo/ui";
import { eventsApi, categoriesApi, type Event, type Category } from "@/lib/api";
import { EventCardSkeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { Breadcrumb } from "@/components/ui/breadcrumb";

function EventCard({ event }: { event: Event }) {
  const date = new Date(event.date);
  const minPrice = event.ticketTypes?.length
    ? Math.min(...event.ticketTypes.map((t) => Number(t.price)))
    : 0;

  return (
    <Link href={`/events/${event.slug || event.id}`}>
      <Card className="cursor-pointer transition-shadow hover:shadow-md">
        <div className="relative aspect-video w-full rounded-t-xl bg-gray-200 dark:bg-gray-700">
          {event.imageUrl ? (
            <Image
              src={event.imageUrl}
              alt={event.title}
              fill
              className="rounded-t-xl object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : null}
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
                One Cikan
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
              {minPrice > 0 ? `${minPrice.toFixed(2)} TL` : "Ucretsiz"}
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
  const debouncedSearch = useDebounce(search, 300);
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
        search: debouncedSearch || undefined,
        page,
        limit: 12,
        status: "PUBLISHED",
      })
      .then((res) => {
        setEvents(res.events);
        setTotalPages(res.totalPages);
      })
      .finally(() => setLoading(false));
  }, [selectedCategory, debouncedSearch, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6" role="search" aria-label="Etkinlik arama">
      <Breadcrumb items={[{ label: "Etkinlikler" }]} />

      <div className="mb-6">
        <h1 className="text-3xl font-bold">Etkinlikler</h1>
        <p className="mt-1 text-gray-500">Tum etkinlikleri kesfedin</p>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-4">
        <label htmlFor="event-search" className="sr-only">Etkinlik ara</label>
        <Input
          id="event-search"
          placeholder="Etkinlik ara..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-sm"
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Kategori filtresi">
          <button
            onClick={() => { setSelectedCategory(""); setPage(1); }}
            className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
              !selectedCategory
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            }`}
          >
            Tumu
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => { setSelectedCategory(cat.id); setPage(1); }}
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
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-label="Yukleniyor">
          {Array.from({ length: 8 }).map((_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="py-12 text-center text-gray-500" role="status">
          Etkinlik bulunamadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-2" aria-label="Sayfalama">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            aria-label="Onceki sayfa"
          >
            Onceki
          </Button>
          <span className="text-sm text-gray-500">
            Sayfa {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            aria-label="Sonraki sayfa"
          >
            Sonraki
          </Button>
        </nav>
      )}
    </div>
  );
}
