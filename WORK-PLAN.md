# EVENT PLATFORM - İŞ PLANI

> Plugin-First SaaS Mimarisi ile Etkinlik Bilet Satış Platformu
> Oluşturulma: 18 Ağustos 2026

---

## Genel Yaklaşım

Her özellik (ödeme, SMS, koltuk haritası, etkinlik türü) plugin olarak paketlenecek.
Core platform ücretsiz, plugin'ler ücretli satılacak.

```
plugins/
├── _core/                    # Plugin API'si ve lifecycle
├── payment-stripe/           # Stripe Ödeme
├── payment-iyzico/           # Iyzico Ödeme
├── payment-paytr/            # PayTR Ödeme
├── seatmap-basic/            # Basit Kategori (Core'da)
├── seatmap-venue/            # Mekan + Oturma Planı
├── email-smtp/               # E-posta Servisi
├── sms-netgsm/               # NetGSM SMS
├── sms-twilio/               # Twilio SMS
├── event-concert/            # Konser/Gösteri
└── event-sports/             # Spor Etkinliği
```

---

## AŞAMA 1: Core Domain Modelleri

**Süre:** ~2 hafta | **Öncelik:** Yüksek

### 1.1 Prisma Schema Genişletme

Yeni tablolar:
- **Category** - Etkinlik kategorileri (konser, tiyatro, spor, konferans)
- **Event** - Etkinlikler (title, description, date, venue, categoryId, organizerId, status)
- **TicketType** - Bilet tipleri (name, price, quantity, eventId)
- **Order** - Siparişler (userId, eventId, totalAmount, status, paymentId)
- **OrderItem** - Sipariş kalemleri (orderId, ticketTypeId, quantity, unitPrice)
- **Venue** - Mekanlar (name, address, city - basit versiyon)
- **Coupon** - Kuponlar (code, discount, validUntil, eventId)
- **Plugin** - Plugin kayıtları (id, name, type, isActive, settings)
- **PluginSetting** - Plugin ayarları (pluginId, key, value)

### 1.2 API Modülleri

| Modül | Endpoint | Açıklama |
|-------|----------|----------|
| `events/` | GET/POST/PUT/DELETE | Etkinlik CRUD + listeleme + filtreleme |
| `categories/` | GET/POST/PUT/DELETE | Kategori yönetimi |
| `tickets/` | GET/POST/PUT/DELETE | Bilet tipi yönetimi |
| `orders/` | GET/POST/PUT | Sipariş oluşturma, listeleme, durum |
| `venues/` | GET/POST/PUT/DELETE | Mekan yönetimi |
| `coupons/` | GET/POST/PUT/DELETE | Kupon yönetimi |
| `organizer/` | GET/POST/PUT | Organizatör paneli endpoints |
| `admin/` | GET/POST/PUT/DELETE | Admin paneli endpoints |

### 1.3 Frontend Sayfaları

| Sayfa | Route | Açıklama |
|-------|-------|----------|
| Etkinlik Listesi | `/events` | Filtreleme, arama, kategori |
| Etkinlik Detay | `/events/[id]` | Detay + bilet seçimi |
| Ödeme | `/checkout` | Sipariş özeti + ödeme |
| Biletlerim | `/my-tickets` | Kullanıcının biletleri |
| Organizatör Dashboard | `/dashboard` | Genel bakış |

---

## AŞAMA 2: Plugin Altyapısı

**Süre:** ~1 hafta | **Öncelik:** Yüksek

### 2.1 Plugin Arayüzü

```typescript
interface Plugin {
  id: string;
  name: string;
  version: string;
  type: 'payment' | 'seatmap' | 'sms' | 'email' | 'event-type';
  description: string;
  hooks: PluginHooks;
  routes?: PluginRoute[];
  settings?: PluginSetting[];
  install(): Promise<void>;
  uninstall(): Promise<void>;
}
```

### 2.2 Plugin Hook'ları

- `onOrderCreate` - Ödeme eklentisi için
- `onTicketPurchase` - Bilet sonrası bildirim
- `onEventCreate` - Etkinlik oluşturma sonrası
- `onSeatSelect` - Koltuk seçimi

### 2.3 Plugin Lifecycle

1. **Discovery** - Plugins klasörünü tara
2. **Load** - Plugin'leri yükle
3. **Register** - Hook'ları kaydet
4. **Activate** - Aktif plugin'leri etkinleştir
5. **Deactivate** - Plugin devre dışı bırak

---

## AŞAMA 3: Ödeme Plugin'leri

**Süre:** ~2 hafta | **Öncelik:** Yüksek

### 3.1 Mock/Test Ödeme (Core'da)

- Basit test amaçlı ödeme
- Sipariş durumunu otomatik tamamlama
- Development modunda varsayılan

### 3.2 Stripe Plugin

- Checkout Session oluşturma
- Webhook handling (payment_intent.succeeded)
- Refund desteği
- Ayarlar: API key, webhook secret

### 3.3 Iyzico Plugin

- Iyzico API entegrasyonu
- 3D Secure desteği
- Taksit seçenekleri
- Ayarlar: API key, secret key, merchant ID

### 3.4 PayTR Plugin

- PayTR API entegrasyonu
- iframe desteği
- Taksit seçenekleri
- Ayarlar: merchant key, merchant salt, merchant ID

---

## AŞAMA 4: Organizatör Paneli

**Süre:** ~2 hafta | **Öncelik:** Yüksek

### 4.1 Sayfalar

| Sayfa | Route | Açıklama |
|-------|-------|----------|
| Dashboard | `/dashboard` | Genel bakış, istatistikler |
| Etkinlikler | `/dashboard/events` | Etkinlik listesi |
| Yeni Etkinlik | `/dashboard/events/new` | Etkinlik oluşturma |
| Etkinlik Düzenle | `/dashboard/events/[id]` | Etkinlik düzenleme |
| Biletler | `/dashboard/tickets` | Bilet yönetimi |
| Siparişler | `/dashboard/orders` | Sipariş yönetimi |
| Raporlar | `/dashboard/reports` | Satış raporları |
| Ayarlar | `/dashboard/settings` | Hesap ayarları |

### 4.2 API Endpoints

- `GET/POST /api/v1/organizer/events` - Etkinlik CRUD
- `GET/PUT /api/v1/organizer/events/:id` - Detay/güncelleme
- `GET /api/v1/organizer/orders` - Sipariş listesi
- `GET /api/v1/organizer/reports` - Satış raporları

---

## AŞAMA 5: Admin Paneli

**Süre:** ~2 hafta | **Öncelik:** Yüksek

### 5.1 Sayfalar

| Sayfa | Route | Açıklama |
|-------|-------|----------|
| Dashboard | `/admin` | Genel bakış, istatistikler |
| Kullanıcılar | `/admin/users` | Kullanıcı yönetimi |
| Etkinlikler | `/admin/events` | Etkinlik yönetimi |
| Kategoriler | `/admin/categories` | Kategori yönetimi |
| Organizatörler | `/admin/organizers` | Organizatör yönetimi |
| Plugin'ler | `/admin/plugins` | Plugin yönetimi |
| Kuponlar | `/admin/coupons` | Kupon yönetimi |
| Ayarlar | `/admin/settings` | Sistem ayarları |
| Raporlar | `/admin/reports` | Genel raporlar |

### 5.2 API Endpoints

- `GET/PUT /api/v1/admin/users` - Kullanıcı yönetimi
- `GET/PUT /api/v1/admin/events` - Etkinlik yönetimi
- `GET/POST /api/v1/admin/categories` - Kategori yönetimi
- `GET/POST /api/v1/admin/plugins` - Plugin yönetimi
- `GET /api/v1/admin/reports` - Raporlama

---

## AŞAMA 6: Ek Plugin'ler

**Süre:** ~2-3 hafta | **Öncelik:** Orta

### 6.1 Seatmap Plugins

- **seatmap-basic**: Basit kategori (VIP/Normal/Ayakta) - Core'da zaten var
- **seatmap-venue**: Mekan + oturma planı (SVG tabanlı koltuk seçimi)

### 6.2 Bildirim Plugin'leri

- **email-smtp**: SMTP ile e-posta (nodemailer)
- **sms-netgsm**: NetGSM SMS API
- **sms-twilio**: Twilio SMS API

### 6.3 Etkinlik Türü Plugin'leri

- **event-concert**: Konser/gösteri özel alanları (sanatçı, süre, yaş sınırı)
- **event-sports**: Spor etkinliği özel alanları (takım, lig, skor)

---

## AŞAMA 7: Shared Packages

**Süre:** ~1 hafta | **Öncelik:** Orta

| Paket | İçerik |
|-------|--------|
| `@repo/types` | TypeScript interface'leri |
| `@repo/validation` | Zod schema'ları |
| `@repo/sdk` | API istemcisi |
| `@repo/constants` | Sabitler |
| `@repo/utils` | Yardımcı fonksiyonlar |
| `@repo/config` | Ortak konfigürasyon |
| `@repo/auth` | Client tarafı auth helper'ları |

---

## AŞAMA 8: UI Bileşenleri Genişletme

**Süre:** ~1 hafta | **Öncelik:** Orta

Yeni bileşenler:
- `Badge` - Durum etiketleri
- `Dialog` / `Modal` - Modal pencere
- `Table` - Veri tablosu
- `Tabs` - Sekme yapısı
- `Select` - Dropdown seçici
- `DatePicker` - Tarih seçici
- `Toast` / `Notification` - Bildirim
- `Skeleton` - Yükleme iskeleti
- `Pagination` - Sayfalama
- `SearchInput` - Arama girdisi
- `StatsCard` - İstatistik kartı
- `DataTable` - Filtreleme/sıralama tablosu

---

## AŞAMA 9: Infrastructure

**Süre:** ~1 hafta | **Öncelik:** Orta

### 9.1 Docker

- Her uygulama için Dockerfile (multi-stage build)
- docker-compose.prod.yml (production)

### 9.2 Nginx

- Reverse proxy konfigürasyonları
- SSL/TLS desteği
- Rate limiting

### 9.3 Scripts

- `setup.sh` - İlk kurulum
- `seed.sh` - Veritabanı doldurma
- `backup.sh` - Veritabanı yedekleme

### 9.4 CI/CD

- GitHub Actions workflow'ları
- Lint + typecheck + test
- Docker build & push
- Deployment

---

## AŞAMA 10: Dokümantasyon

**Süre:** ~3 gün | **Öncelik:** Düşük

- `README.md` - Proje tanıtımı, kurulum
- `docs/installation.md` - Kurulum rehberi
- `docs/architecture.md` - Mimari açıklama
- `docs/database.md` - Veritabanı şeması
- `docs/environment.md` - Çevresel değişkenler
- `docs/plugins.md` - Plugin geliştirme rehberi
- `docs/payments.md` - Ödeme entegrasyonu
- `docs/deployment.md` - Deploy rehberi
- `docs/customization.md` - Özelleştirme rehberi

---

## AŞAMA 11: Testler

**Süre:** ~1-2 hafta | **Öncelik:** Orta

- API unit testleri (her modül için)
- API E2E testleri (auth, event, order akışları)
- Frontend component testleri
- Plugin testleri

---

## TAHMİNİ SÜRE ÖZETİ

| Aşama | Süre | Öncelik |
|-------|------|---------|
| 1. Core Domain | 2 hafta | Yüksek |
| 2. Plugin Altyapısı | 1 hafta | Yüksek |
| 3. Ödeme Plugin'leri | 2 hafta | Yüksek |
| 4. Organizatör Paneli | 2 hafta | Yüksek |
| 5. Admin Paneli | 2 hafta | Yüksek |
| 6. Ek Plugin'ler | 2-3 hafta | Orta |
| 7. Shared Packages | 1 hafta | Orta |
| 8. UI Bileşenleri | 1 hafta | Orta |
| 9. Infrastructure | 1 hafta | Orta |
| 10. Dokümantasyon | 3 gün | Düşük |
| 11. Testler | 1-2 hafta | Orta |
| **TOPLAM** | **~14-16 hafta** | - |
