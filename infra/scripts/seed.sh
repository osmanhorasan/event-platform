#!/bin/bash
set -e

echo "🌱 Veritabani seed baslatiliyor..."

cd apps/api

npx ts-node -r tsconfig-paths/register -e "
const { PrismaClient } = require('@prisma/client');
const argon2 = require('argon2');
const prisma = new PrismaClient();

async function seed() {
  // Admin kullanici olustur
  const adminPassword = await argon2.hash('admin123');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@eventplatform.com' },
    update: {},
    create: {
      email: 'admin@eventplatform.com',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'Yonetici',
      role: 'ADMIN',
      isActive: true,
    },
  });
  console.log('✅ Admin kullanici: admin@eventplatform.com / admin123');

  // Organizator kullanici olustur
  const orgPassword = await argon2.hash('organizer123');
  const organizer = await prisma.user.upsert({
    where: { email: 'organizer@eventplatform.com' },
    update: {},
    create: {
      email: 'organizer@eventplatform.com',
      passwordHash: orgPassword,
      firstName: 'Mehmet',
      lastName: 'Duzenleyici',
      role: 'ORGANIZER',
      isActive: true,
    },
  });
  console.log('✅ Organizator: organizer@eventplatform.com / organizer123');

  // Musteri kullanici olustur
  const customerPassword = await argon2.hash('customer123');
  await prisma.user.upsert({
    where: { email: 'customer@eventplatform.com' },
    update: {},
    create: {
      email: 'customer@eventplatform.com',
      passwordHash: customerPassword,
      firstName: 'Ayse',
      lastName: 'Musteri',
      role: 'CUSTOMER',
      isActive: true,
    },
  });
  console.log('✅ Musteri: customer@eventplatform.com / customer123');

  // Kategoriler
  const categories = [
    { name: 'Konser', slug: 'konser', icon: '🎵' },
    { name: 'Tiyatro', slug: 'tiyatro', icon: '🎭' },
    { name: 'Spor', slug: 'spor', icon: '⚽' },
    { name: 'Konferans', slug: 'konferans', icon: '🎤' },
    { name: 'Festival', slug: 'festival', icon: '🎪' },
    { name: 'Stand-up', slug: 'stand-up', icon: '😂' },
  ];

  const createdCategories = [];
  for (const cat of categories) {
    const c = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    createdCategories.push(c);
  }
  console.log('✅ ' + categories.length + ' kategori olusturuldu');

  // Mekanlar
  const venues = [
    { name: 'Vodafone Park', city: 'Istanbul', capacity: 42000, address: 'Besiktas, Istanbul' },
    { name: 'Ankara Arena', city: 'Ankara', capacity: 10000, address: 'Cankaya, Ankara' },
    { name: 'Izmir Arena', city: 'Izmir', capacity: 7000, address: 'Konak, Izmir' },
  ];

  const createdVenues = [];
  for (const v of venues) {
    const existing = await prisma.venue.findFirst({ where: { name: v.name } });
    if (!existing) {
      const created = await prisma.venue.create({ data: v });
      createdVenues.push(created);
    } else {
      createdVenues.push(existing);
    }
  }
  console.log('✅ ' + venues.length + ' mekan olusturuldu');

  // Ornek etkinlikler
  const events = [
    {
      title: 'Tarkan Konseri 2026',
      slug: 'tarkan-konseri-2026',
      description: 'Turk pop muziginin krali Tarkan, yillar sonra tekrar sahne aliyor!',
      date: new Date('2026-10-15T20:00:00'),
      status: 'PUBLISHED',
      isFeatured: true,
      organizerId: organizer.id,
      categoryId: createdCategories[0].id,
      venueId: createdVenues[0].id,
    },
    {
      title: 'Hamlet - Istanbul Devlet Tiyatrosu',
      slug: 'hamlet-istanbul-devlet-tiyatrosu',
      description: 'Shakespeare\'in olmazsa olmaz eseri Hamlet, buyuk sahnede!',
      date: new Date('2026-09-20T19:00:00'),
      status: 'PUBLISHED',
      isFeatured: true,
      organizerId: organizer.id,
      categoryId: createdCategories[1].id,
      venueId: createdVenues[1].id,
    },
    {
      title: 'Fenerbahce - Galatasaray Derby',
      slug: 'fenerbahce-galatasaray-derby',
      description: 'Turkiye\'nin en buyuk derbisi!',
      date: new Date('2026-11-01T19:00:00'),
      status: 'PUBLISHED',
      isFeatured: true,
      organizerId: organizer.id,
      categoryId: createdCategories[2].id,
      venueId: createdVenues[0].id,
    },
  ];

  for (const eventData of events) {
    const existing = await prisma.event.findUnique({ where: { slug: eventData.slug } });
    if (!existing) {
      const event = await prisma.event.create({ data: eventData });
      
      // Bilet tipleri ekle
      await prisma.ticketType.createMany({
        data: [
          { eventId: event.id, name: 'VIP', price: 2500, quantity: 500, maxPerOrder: 4 },
          { eventId: event.id, name: 'Normal', price: 750, quantity: 5000, maxPerOrder: 8 },
          { eventId: event.id, name: 'Ayakta', price: 250, quantity: 10000, maxPerOrder: 10 },
        ],
      });
      console.log('✅ Etkinlik: ' + eventData.title);
    }
  }

  // Kupon ornegi
  const existingCoupon = await prisma.coupon.findUnique({ where: { code: 'HOSGELDIN10' } });
  if (!existingCoupon) {
    await prisma.coupon.create({
      data: {
        code: 'HOSGELDIN10',
        type: 'PERCENTAGE',
        value: 10,
        maxUses: 100,
        validUntil: new Date('2026-12-31'),
        isActive: true,
      },
    });
    console.log('✅ Kupon: HOSGELDIN10 (%%10 indirim)');
  }

  console.log('');
  console.log('🎉 Seed basariyla tamamlandi!');
  console.log('');
  console.log('Giris bilgileri:');
  console.log('  Admin:     admin@eventplatform.com / admin123');
  console.log('  Organizer: organizer@eventplatform.com / organizer123');
  console.log('  Customer:  customer@eventplatform.com / customer123');
}

seed()
  .catch(console.error)
  .finally(() => prisma.\$disconnect());
"

cd ../..
echo "✅ Seed tamamlandi!"
