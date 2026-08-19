import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EventDetailClient } from './event-detail-client';
import { EventJsonLd, BreadcrumbJsonLd } from '@/components/seo/json-ld';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://eventplatform.com';

async function getEvent(idOrSlug: string) {
  try {
    const res = await fetch(`${API_URL}/events/${idOrSlug}`, {
      next: { revalidate: 60 },
    });
    const body = await res.json();
    if (!body.success) return null;
    return body.data;
  } catch {
    return null;
  }
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const event = await getEvent(id);

  if (!event) {
    return { title: 'Etkinlik Bulunamadi' };
  }

  const date = new Date(event.date);
  const minPrice = event.ticketTypes?.length
    ? Math.min(...event.ticketTypes.map((t: { price: number }) => Number(t.price)))
    : 0;

  return {
    title: event.title,
    description: event.description || `${event.title} - ${date.toLocaleDateString('tr-TR')} | Biletler ${minPrice > 0 ? `${minPrice.toFixed(2)} TL` : 'ucretsiz'}`,
    openGraph: {
      title: event.title,
      description: event.description || event.title,
      url: `${BASE_URL}/events/${event.slug || event.id}`,
      type: 'website',
      images: event.imageUrl ? [{ url: event.imageUrl, width: 1200, height: 630, alt: event.title }] : [],
      locale: 'tr_TR',
    },
    twitter: {
      card: 'summary_large_image',
      title: event.title,
      description: event.description || event.title,
      images: event.imageUrl ? [event.imageUrl] : [],
    },
    alternates: {
      canonical: `${BASE_URL}/events/${event.slug || event.id}`,
    },
  };
}

export default async function EventDetailPage({ params }: Props) {
  const { id } = await params;
  const event = await getEvent(id);

  if (!event) {
    notFound();
  }

  return (
    <>
      <EventJsonLd event={event} />
      <BreadcrumbJsonLd
        items={[
          { name: 'Ana Sayfa', url: '/' },
          { name: 'Etkinlikler', url: '/events' },
          { name: event.title, url: `/events/${event.slug || event.id}` },
        ]}
      />
      <EventDetailClient event={event} />
    </>
  );
}
