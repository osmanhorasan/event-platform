# Veritabanı

## Teknoloji

- **Veritabanı**: PostgreSQL 16
- **ORM**: Prisma 6
- **Cache**: Redis 7

## Tablolar

### User
Kullanıcı bilgileri ve kimlik doğrulama.

| Alan | Tip | Açıklama |
|------|-----|----------|
| id | String (cuid) | Benzersiz tanımlayıcı |
| email | String (unique) | E-posta adresi |
| passwordHash | String | Argon2 ile hashlenmiş şifre |
| firstName | String? | Ad |
| lastName | String? | Soyad |
| phone | String? | Telefon |
| role | UserRole | CUSTOMER, ORGANIZER, ADMIN |
| isActive | Boolean | Hesap aktif mi? |
| emailVerifiedAt | DateTime? | E-posta doğrulama tarihi |

### UserSession
JWT oturumları ve cihaz bilgileri.

| Alan | Tip | Açıklama |
|------|-----|----------|
| id | String (cuid) | Oturum ID |
| userId | String | Kullanıcı ID (FK) |
| refreshTokenHash | String | SHA256 hashlenmiş refresh token |
| ipAddress | String? | IP adresi |
| userAgent | String? | Tarayıcı bilgisi |
| deviceName | String? | Cihaz adı |
| expiresAt | DateTime | Bitiş tarihi |
| revokedAt | DateTime? | İptal tarihi |

### Category
Etkinlik kategorileri.

| Alan | Tip | Açıklama |
|------|-----|----------|
| id | String (cuid) | Kategori ID |
| name | String (unique) | Kategori adı |
| slug | String (unique) | URL dostu ad |
| icon | String? | Emoji ikon |
| isActive | Boolean | Aktif mi? |

### Venue
Etkinlik mekanları.

| Alan | Tip | Açıklama |
|------|-----|----------|
| id | String (cuid) | Mekan ID |
| name | String | Mekan adı |
| address | String? | Adres |
| city | String? | Şehir |
| country | String? | Ülke |
| capacity | Int? | Kapasite |
| mapConfig | Json? | Koltuk haritası konfigürasyonu |

### Event
Etkinlikler.

| Alan | Tip | Açıklama |
|------|-----|----------|
| id | String (cuid) | Etkinlik ID |
| title | String | Etkinlik adı |
| slug | String (unique) | URL dostu ad |
| description | String? | Açıklama |
| imageUrl | String? | Görsel URL |
| date | DateTime | Başlangıç tarihi |
| dateEnd | DateTime? | Bitiş tarihi |
| doorsOpen | DateTime? | Kapı açılış |
| status | EventStatus | DRAFT, PUBLISHED, CANCELLED, COMPLETED |
| isFeatured | Boolean | Öne çıkan mı? |
| maxPerOrder | Int | Sipariş başına maks bilet |
| organizerId | String | Organizatör ID (FK) |
| categoryId | String | Kategori ID (FK) |
| venueId | String? | Mekan ID (FK) |

### TicketType
Bilet tipleri ve fiyatları.

| Alan | Tip | Açıklama |
|------|-----|----------|
| id | String (cuid) | Bilet tipi ID |
| name | String | Bilet adı (VIP, Normal, Ayakta) |
| description | String? | Açıklama |
| price | Decimal | Fiyat |
| quantity | Int | Toplam miktar |
| sold | Int | Satılan |
| minPerOrder | Int | Sipariş başına min |
| maxPerOrder | Int | Sipariş başına maks |
| isActive | Boolean | Aktif mi? |
| eventId | String | Etkinlik ID (FK) |

### Order
Siparişler.

| Alan | Tip | Açıklama |
|------|-----|----------|
| id | String (cuid) | Sipariş ID |
| orderNumber | String (unique) | Sipariş numarası |
| status | OrderStatus | PENDING, CONFIRMED, CANCELLED, REFUNDED |
| totalAmount | Decimal | Toplam tutar |
| currency | String | Para birimi (TRY) |
| paymentId | String? | Ödeme referansı |
| paymentMethod | String? | Ödeme yöntemi |
| couponId | String? | Kupon ID (FK) |
| userId | String | Kullanıcı ID (FK) |
| eventId | String | Etkinlik ID (FK) |
| paidAt | DateTime? | Ödeme tarihi |
| cancelledAt | DateTime? | İptal tarihi |

### OrderItem
Sipariş kalemleri.

| Alan | Tip | Açıklama |
|------|-----|----------|
| id | String (cuid) | Kaleme ID |
| quantity | Int | Adet |
| unitPrice | Decimal | Birim fiyat |
| totalPrice | Decimal | Toplam fiyat |
| orderId | String | Sipariş ID (FK) |
| ticketTypeId | String | Bilet tipi ID (FK) |

### Coupon
Kuponlar.

| Alan | Tip | Açıklama |
|------|-----|----------|
| id | String (cuid) | Kupon ID |
| code | String (unique) | Kupon kodu |
| type | CouponType | PERCENTAGE, FIXED |
| value | Decimal | Değer |
| maxUses | Int? | Maksimum kullanım |
| usedCount | Int | Mevcut kullanım |
| minAmount | Decimal? | Minimum tutar |
| validFrom | DateTime | Başlangıç tarihi |
| validUntil | DateTime | Bitiş tarihi |
| isActive | Boolean | Aktif mi? |
| eventId | String? | Belirli etkinlik için |
| userId | String? | Belirli kullanıcı için |

### Plugin
Plugin kayıtları.

| Alan | Tip | Açıklama |
|------|-----|----------|
| id | String (cuid) | Plugin ID |
| name | String (unique) | Plugin adı |
| slug | String (unique) | URL dostu ad |
| description | String? | Açıklama |
| version | String | Versiyon |
| type | PluginType | PAYMENT, SEATMAP, SMS, EMAIL, EVENT_TYPE |
| isActive | Boolean | Aktif mi? |
| config | Json? | Konfigürasyon |

### PluginSetting
Plugin ayarları.

| Alan | Tip | Açıklama |
|------|-----|----------|
| id | String (cuid) | Ayar ID |
| key | String | Ayar anahtarı |
| value | String | Değer |
| isSecret | Boolean | Gizli mi? |
| pluginId | String | Plugin ID (FK) |

## Migration'lar

```bash
# Yeni migration oluştur
cd apps/api
npx prisma migrate dev --name <migration-name>

# Migration'ları uygula
npx prisma migrate deploy

# Prisma Client'ı yeniden oluştur
npx prisma generate

# Veritabanını sıfırla (dikkatli kullanın!)
npx prisma migrate reset
```

## Seed

```bash
bash infra/scripts/seed.sh
```
