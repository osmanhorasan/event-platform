"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@repo/ui";
import { useAuth } from "@/providers/auth-provider";
import type { Event, TicketType } from "@/lib/api";
import { Breadcrumb } from "@/components/ui/breadcrumb";

function TicketSelector({
  ticketType,
  quantity,
  onChange,
}: {
  ticketType: TicketType;
  quantity: number;
  onChange: (qty: number) => void;
}) {
  const available = ticketType.quantity - ticketType.sold;

  return (
    <div className="flex items-center justify-between rounded-lg border p-4">
      <div>
        <h4 className="font-medium">{ticketType.name}</h4>
        {ticketType.description && (
          <p className="text-sm text-gray-500">{ticketType.description}</p>
        )}
        <p className="mt-1 text-sm text-gray-500">
          Kalan: {available} • Maks: {ticketType.maxPerOrder}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-lg font-bold">{Number(ticketType.price).toFixed(2)} ₺</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onChange(Math.max(0, quantity - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-full border text-lg font-bold hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            -
          </button>
          <span className="w-8 text-center font-medium">{quantity}</span>
          <button
            onClick={() => onChange(Math.min(available, ticketType.maxPerOrder, quantity + 1))}
            className="flex h-8 w-8 items-center justify-center rounded-full border text-lg font-bold hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}

export function EventDetailClient({ event }: { event: Event }) {
  const router = useRouter();
  const { user } = useAuth();
  const [selectedTickets, setSelectedTickets] = useState<Record<string, number>>({});

  const handleTicketChange = (ticketTypeId: string, quantity: number) => {
    setSelectedTickets((prev) => ({ ...prev, [ticketTypeId]: quantity }));
  };

  const totalAmount = event?.ticketTypes?.reduce((sum, t) => {
    const qty = selectedTickets[t.id] || 0;
    return sum + Number(t.price) * qty;
  }, 0) || 0;

  const totalTickets = Object.values(selectedTickets).reduce((sum, qty) => sum + qty, 0);

  const handleCheckout = () => {
    if (!user) {
      router.push("/login");
      return;
    }
    const items = Object.entries(selectedTickets)
      .filter(([, qty]) => qty > 0)
      .map(([ticketTypeId, quantity]) => ({ ticketTypeId, quantity }));

    if (items.length === 0) return;

    sessionStorage.setItem(
      "checkout",
      JSON.stringify({
        eventId: event?.id,
        eventTitle: event?.title,
        items,
        totalAmount,
      })
    );
    router.push("/checkout");
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: event.title,
        text: event.description || event.title,
        url: window.location.href,
      });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      alert("Baglanti kopyalandi!");
    }
  };

  const date = new Date(event.date);

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <Breadcrumb
          items={[
            { label: "Etkinlikler", href: "/events" },
            { label: event.title },
          ]}
        />
        {event.imageUrl && (
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-gray-200 dark:bg-gray-700">
            <Image
              src={event.imageUrl}
              alt={event.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </div>
        )}

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {event.category && (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                {event.category.name}
              </span>
            )}
            <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800 dark:bg-green-900 dark:text-green-200">
              {event.status === "PUBLISHED" ? "Aktif" : event.status}
            </span>
            <Button variant="outline" size="sm" onClick={handleShare}>
              Paylas
            </Button>
          </div>

          <h1 className="text-3xl font-bold">{event.title}</h1>

          <div className="grid grid-cols-1 gap-4 text-sm text-gray-600 dark:text-gray-400 md:grid-cols-3">
            <div>
              <span className="font-medium">Tarih:</span>{" "}
              {date.toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>
            <div>
              <span className="font-medium">Saat:</span>{" "}
              {date.toLocaleTimeString("tr-TR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
            {event.venue && (
              <div>
                <span className="font-medium">Mekan:</span> {event.venue.name}
                {event.venue.city && `, ${event.venue.city}`}
              </div>
            )}
          </div>

          {event.description && (
            <div className="prose dark:prose-invert max-w-none">
              <p>{event.description}</p>
            </div>
          )}

          {event.organizer && (
            <p className="text-sm text-gray-500">
              Duzenleyen: {event.organizer.firstName} {event.organizer.lastName}
            </p>
          )}
        </div>

        {event.ticketTypes && event.ticketTypes.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Bilet Secimi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {event.ticketTypes.map((tt) => (
                <TicketSelector
                  key={tt.id}
                  ticketType={tt}
                  quantity={selectedTickets[tt.id] || 0}
                  onChange={(qty) => handleTicketChange(tt.id, qty)}
                />
              ))}

              {totalTickets > 0 && (
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-medium">
                      {totalTickets} bilet
                    </span>
                    <span className="text-2xl font-bold text-green-600">
                      {totalAmount.toFixed(2)} ₺
                    </span>
                  </div>
                  <Button className="mt-4 w-full" onClick={handleCheckout}>
                    Odemeye Gec
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
