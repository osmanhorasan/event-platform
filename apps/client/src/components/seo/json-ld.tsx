// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function EventJsonLd({ event }: { event: any }) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://eventplatform.com";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.description || "",
    url: `${baseUrl}/events/${event.slug || event.id}`,
    image: event.imageUrl || "",
    startDate: event.date,
    endDate: event.dateEnd || event.date,
    eventStatus: `https://schema.org/${event.status === "PUBLISHED" ? "EventScheduled" : "EventCancelled"}`,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    organizer: event.organizer
      ? {
          "@type": "Organization",
          name: `${event.organizer.firstName || ""} ${event.organizer.lastName || ""}`.trim(),
        }
      : undefined,
    location: event.venue
      ? {
          "@type": "Place",
          name: event.venue.name,
          address: event.venue.address || "",
        }
      : undefined,
    offers: event.ticketTypes?.map((tt: any) => ({
      "@type": "Offer",
      name: tt.name,
      price: Number(tt.price),
      priceCurrency: "TRY",
      availability: tt.sold < tt.quantity ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      url: `${baseUrl}/events/${event.slug || event.id}`,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export function OrganizationJsonLd() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://eventplatform.com";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Event Platform",
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
    sameAs: [],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      availableLanguage: "Turkish",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export function BreadcrumbJsonLd({ items }: { items: Array<{ name: string; url: string }> }) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://eventplatform.com";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${baseUrl}${item.url}`,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
