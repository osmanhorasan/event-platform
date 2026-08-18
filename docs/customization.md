# Ozellestirme Rehberi

## Tema Ozellestirme

### Renk Semasi

`packages/ui/src/app/globals.css` dosyasinda tema renklerini degistirin.

### Bilesen Stilleri

Tailwind CSS ile bilesen stillerini ozellestirin. CVA (class-variance-authority) kullanarak yeni varyantlar ekleyebilirsiniz.

## API Ozellestirme

### Yeni Modul Ekleme

1. `apps/api/src/` altinda klasor olusturun
2. DTO, Service, Controller ve Module dosyalari olusturun
3. `app.module.ts` dosyasina import edin

### Yeni Endpoint Ekleme

Mevcut modullere yeni endpoint'ler eklemek icin Controller dosyasini duzenleyin.

## Frontend Ozellestirme

### Yeni Sayfa Ekleme

`apps/client/src/app/` altinda yeni klasor ve `page.tsx` dosyasi olusturun.

### Yeni Bilesen Ekleme

`packages/ui/src/components/` altinda yeni bilesen olusturun ve `index.ts` dosyasindan export edin.

## Plugin Ekleme

1. `plugins/` dizininde yeni klasor olusturun
2. `src/index.ts` dosyasinda plugin'i tanimlayin
3. `apps/api/src/plugins/core/plugin-manager.ts` dosyasina plugin'i ekleyin
4. Uygulamayi yeniden baslatın
