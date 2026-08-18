# Mimari

## Genel Bakış

Event Platform, pnpm monorepo yapısıyla oluşturulmuş modüler bir SaaS platformudur.

## Mimari Yapı

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT (3000)                        │
│                  Next.js 15 + React 19                   │
│            Bilet satış, etkinlik listeleme               │
└─────────────────────┬───────────────────────────────────┘
                      │ HTTP
┌─────────────────────▼───────────────────────────────────┐
│                     API (4000)                           │
│                  NestJS 11 + Express                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│  │   Auth   │ │  Events  │ │  Orders  │ │  Admin   │   │
│  │  Module  │ │  Module  │ │  Module  │ │  Module  │   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │              Plugin System (Core)                 │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐         │   │
│  │  │ Payment  │ │ Seatmap  │ │   SMS    │         │   │
│  │  │ Plugins  │ │ Plugins  │ │ Plugins  │         │   │
│  │  └──────────┘ └──────────┘ └──────────┘         │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────┬───────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
   ┌────▼────┐  ┌─────▼─────┐  ┌───▼───┐
   │PostgreSQL│  │   Redis   │  │ SMTP  │
   │   (16)   │  │    (7)    │  │Server │
   └─────────┘  └───────────┘  └───────┘
```

## Modüler Tasarım

### Core Modülleri

| Modül | Görev |
|-------|-------|
| AuthModule | JWT tabanlı kimlik doğrulama, session yönetimi |
| EventsModule | Etkinlik CRUD, listeleme, filtreleme |
| CategoriesModule | Kategori yönetimi |
| TicketsModule | Bilet tipi yönetimi |
| OrdersModule | Sipariş oluşturma, durum yönetimi |
| VenuesModule | Mekan yönetimi |
| CouponsModule | Kupon yönetimi |
| OrganizerModule | Organizatör paneli API |
| AdminModule | Admin paneli API |
| PluginCoreModule | Plugin altyapısı |

### Plugin Sistemi

Plugin'ler bağımsız paketler olarak çalışır:

```typescript
interface Plugin {
  metadata: PluginMetadata;
  settings?: PluginSettingDefinition[];
  hooks: PluginHooks;
  install: () => Promise<void>;
  uninstall: () => Promise<void>;
}
```

**Hook'lar:**
- `onOrderCreate` - Sipariş oluşturulduğunda
- `onOrderConfirm` - Sipariş onaylandığında
- `onOrderCancel` - Sipariş iptal edildiğinde
- `onTicketPurchase` - Bilet satın alındığında
- `onEventCreate` - Etkinlik oluşturulduğunda

## Veritabanı Şeması

```
User ──────┬── UserSession
           ├── Event (as organizer)
           ├── Order
           └── Coupon

Event ─────┬── TicketType
           ├── Order
           ├── Coupon
           ├── Category
           └── Venue

Order ─────┬── OrderItem
           └── Coupon

Plugin ──── PluginSetting
```

## Güvenlik

- **JWT**: Access token (15dk) + Refresh token (7 gün) rotation
- **Argon2**: Şifre hashleme
- **Helmet**: HTTP güvenlik başlıkları
- **Rate Limiting**: 30 istek/saniye
- **CORS**: Sadece izin verilen origin'ler
- **Validation**: class-validator + Zod

## Performans

- **Redis**: Oturum önbellekleme, rate limiting
- **Prisma**: Connection pooling
- **Turborepo**: Paralel build
- **Next.js**: SSR/SSG, Turbopack
