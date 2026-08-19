"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const argon2 = __importStar(require("argon2"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
    const passwordHash = await argon2.hash('Test1234!');
    const admin = await prisma.user.upsert({
        where: { email: 'admin@eventplatform.com' },
        update: {},
        create: {
            email: 'admin@eventplatform.com',
            passwordHash,
            firstName: 'Admin',
            lastName: 'Admin',
            role: 'ADMIN',
            isActive: true,
            emailVerifiedAt: new Date(),
        },
    });
    const organizer = await prisma.user.upsert({
        where: { email: 'organizer@eventplatform.com' },
        update: {},
        create: {
            email: 'organizer@eventplatform.com',
            passwordHash,
            firstName: 'Organizator',
            lastName: 'Yonetici',
            role: 'ORGANIZER',
            isActive: true,
            emailVerifiedAt: new Date(),
        },
    });
    const customer = await prisma.user.upsert({
        where: { email: 'musteri@eventplatform.com' },
        update: {},
        create: {
            email: 'musteri@eventplatform.com',
            passwordHash,
            firstName: 'Musteri',
            lastName: 'Kullanici',
            role: 'CUSTOMER',
            isActive: true,
            emailVerifiedAt: new Date(),
        },
    });
    console.log(`Users: admin=${admin.id}, organizer=${organizer.id}, customer=${customer.id}`);
    const categories = await Promise.all([
        prisma.category.upsert({
            where: { slug: 'konser' },
            update: {},
            create: { name: 'Konser', slug: 'konser', icon: '🎵', isActive: true },
        }),
        prisma.category.upsert({
            where: { slug: 'tiyatro' },
            update: {},
            create: { name: 'Tiyatro', slug: 'tiyatro', icon: '🎭', isActive: true },
        }),
        prisma.category.upsert({
            where: { slug: 'spor' },
            update: {},
            create: { name: 'Spor', slug: 'spor', icon: '⚽', isActive: true },
        }),
        prisma.category.upsert({
            where: { slug: 'konferans' },
            update: {},
            create: { name: 'Konferans', slug: 'konferans', icon: '🎤', isActive: true },
        }),
    ]);
    console.log(`Categories: ${categories.map((c) => c.name).join(', ')}`);
    const venue = await prisma.venue.upsert({
        where: { id: 'venue-1' },
        update: {},
        create: {
            id: 'venue-1',
            name: 'Volkswagen Arena',
            address: 'Beylikduzu, Istanbul',
            city: 'Istanbul',
            capacity: 15000,
        },
    });
    const events = [
        {
            slug: 'tarkan-konser-2026',
            title: 'Tarkan Konser 2026',
            description: 'Turk pop muziginin krali Tarkan ile unutulmaz bir aksam!',
            categoryId: categories[0].id,
            venueId: venue.id,
            date: new Date('2026-12-15T21:00:00'),
            status: 'PUBLISHED',
            isFeatured: true,
        },
        {
            slug: 'hamlet-tiyatro',
            title: 'Hamlet - Istanbul Devlet Tiyatrosu',
            description: 'Shakespeare\'in olmez eseri Hamlet, sahnede!',
            categoryId: categories[1].id,
            venueId: venue.id,
            date: new Date('2026-11-20T20:00:00'),
            status: 'PUBLISHED',
            isFeatured: false,
        },
        {
            slug: 'fenerbahce-galatasaray',
            title: 'Fenerbahce - Galatasaray',
            description: 'Turk futbolunun en buyuk derbisi!',
            categoryId: categories[2].id,
            venueId: venue.id,
            date: new Date('2026-10-10T19:00:00'),
            status: 'PUBLISHED',
            isFeatured: true,
        },
        {
            slug: 'tech-summit-2026',
            title: 'Tech Summit Istanbul 2026',
            description: 'Turkiye\'nin en buyuk teknoloji konferansi.',
            categoryId: categories[3].id,
            venueId: venue.id,
            date: new Date('2026-09-25T09:00:00'),
            status: 'PUBLISHED',
            isFeatured: false,
        },
        {
            slug: 'draft-etkinlik',
            title: 'Draft Etkinlik',
            description: 'Bu etkinlik henuz yayinlanmadi.',
            categoryId: categories[0].id,
            venueId: venue.id,
            date: new Date('2027-01-01T12:00:00'),
            status: 'DRAFT',
            isFeatured: false,
        },
    ];
    for (const eventData of events) {
        const event = await prisma.event.upsert({
            where: { slug: eventData.slug },
            update: {},
            create: {
                ...eventData,
                organizerId: organizer.id,
            },
        });
        await prisma.ticketType.upsert({
            where: { id: `tt-${event.id}-vip` },
            update: {},
            create: {
                id: `tt-${event.id}-vip`,
                name: 'VIP',
                description: 'VIP giris + lounge erisimi',
                price: 2500,
                quantity: 100,
                sold: 15,
                minPerOrder: 1,
                maxPerOrder: 4,
                isActive: true,
                eventId: event.id,
            },
        });
        await prisma.ticketType.upsert({
            where: { id: `tt-${event.id}-normal` },
            update: {},
            create: {
                id: `tt-${event.id}-normal`,
                name: 'Normal',
                description: 'Standart bilet',
                price: 500,
                quantity: 500,
                sold: 120,
                minPerOrder: 1,
                maxPerOrder: 10,
                isActive: true,
                eventId: event.id,
            },
        });
        await prisma.ticketType.upsert({
            where: { id: `tt-${event.id}-ogrenci` },
            update: {},
            create: {
                id: `tt-${event.id}-ogrenci`,
                name: 'Ogrenci',
                description: 'Ogrenci indirimli bilet (ogrenci karti gerekli)',
                price: 250,
                quantity: 200,
                sold: 50,
                minPerOrder: 1,
                maxPerOrder: 2,
                isActive: true,
                eventId: event.id,
            },
        });
    }
    console.log(`Events: ${events.length} events with ticket types created`);
    await prisma.coupon.upsert({
        where: { code: 'HOŞGELDİN10' },
        update: {},
        create: {
            code: 'HOŞGELDİN10',
            type: 'PERCENTAGE',
            value: 10,
            maxUses: 100,
            validUntil: new Date('2027-12-31'),
            isActive: true,
        },
    });
    console.log('Seed completed!');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map