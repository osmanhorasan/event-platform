#!/bin/bash
set -e

echo "🚀 Event Platform kurulum baslatiliyor..."

# .env dosyasini kontrol et
if [ ! -f .env ]; then
  echo "📋 .env dosyasi olusturuluyor..."
  cp .env.example .env
  echo "⚠️  .env dosyasini duzenleyin (JWT secrets, database URL vb.)"
fi

# Node.js ve pnpm versiyonlarini kontrol et
echo "📦 Bagimliliklar yukleniyor..."
pnpm install

# Docker servislerini baslat
echo "🐳 Docker servisleri baslatiliyor..."
docker compose up -d postgres redis

# Veritabaninin hazir olmasini bekle
echo "⏳ Veritabani hazir olmasi bekleniyor..."
sleep 5

# Prisma migration'lari uygula
echo "🗄️  Veritabani migration'lari uygulanıyor..."
cd apps/api
npx prisma migrate deploy
cd ../..

# Veritabanini doldur
echo "🌱 Veritabani dolduruluyor..."
cd apps/api
npx ts-node -r tsconfig-paths/register -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seed() {
  // Kategoriler
  const categories = [
    { name: 'Konser', slug: 'konser', icon: '🎵' },
    { name: 'Tiyatro', slug: 'tiyatro', icon: '🎭' },
    { name: 'Spor', slug: 'spor', icon: '⚽' },
    { name: 'Konferans', slug: 'konferans', icon: '🎤' },
    { name: 'Festival', slug: 'festival', icon: '🎪' },
    { name: 'Stand-up', slug: 'stand-up', icon: '😂' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  console.log('✅ Kategoriler olusturuldu');

  // Varsayilan mekanlar
  const venues = [
    { name: 'Vodafone Park', city: 'Istanbul', capacity: 42000 },
    { name: 'Ankara Arena', city: 'Ankara', capacity: 10000 },
    { name: 'Izmir Arena', city: 'Izmir', capacity: 7000 },
  ];

  for (const venue of venues) {
    const existing = await prisma.venue.findFirst({ where: { name: venue.name } });
    if (!existing) {
      await prisma.venue.create({ data: venue });
    }
  }

  console.log('✅ Mekanlar olusturuldu');
  console.log('✅ Seed tamamlandi');
}

seed()
  .catch(console.error)
  .finally(() => prisma.\$disconnect());
"
cd ../..

echo ""
echo "✅ Kurulum tamamlandi!"
echo ""
echo "Baslatmak icin: pnpm dev"
echo "Swagger docs: http://localhost:4000/docs"
echo "Client: http://localhost:3000"
echo "Dashboard: http://localhost:3001"
echo "Admin: http://localhost:3002"
