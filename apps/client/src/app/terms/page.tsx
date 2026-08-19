import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Kullanim Sartlari",
  description: "Event Platform kullanim sartlari ve sozlesme kosullari.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <nav className="mb-8 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/" className="hover:text-blue-600">Ana Sayfa</Link>
        <span className="mx-2">/</span>
        <span>Kullanim Sartlari</span>
      </nav>

      <h1 className="mb-6 text-3xl font-bold">Kullanim Sartlari</h1>
      <p className="mb-4 text-sm text-gray-500">Son guncelleme: 19 Agustos 2026</p>

      <div className="prose dark:prose-invert max-w-none space-y-6">
        <section>
          <h2>1. Sozlesmenin kabulu</h2>
          <p>
            Bu web sitesini ve hizmetlerini kullanarak asagidaki kullanim sartlarini kabul etmis olursunuz.
            Bu sartlari kabul etmiyorsaniz, lutfen platformu kullanmayin.
          </p>
        </section>

        <section>
          <h2>2. Hesap olusturma</h2>
          <ul>
            <li>18 yasindan buyuk olmaniz gerekmektedir</li>
            <li>Bilgilerin dogru ve guncel olmasini saglamak sizin sorumlulugunuzdur</li>
            <li>Hesap guvenliginizi saglamakla yukumlusunuz</li>
            <li>Hesabiniz size aittir; baska kisilerle paylasmamaniz gerekmektedir</li>
          </ul>
        </section>

        <section>
          <h2>3. Bilet satin alma</h2>
          <ul>
            <li>Bilet satin alma islemleri geri dondurulemez (kanunen gerekli durumlar hariç)</li>
            <li>Biletler kisiseldir; baska kisilere devredilemez</li>
            <li>Etkinlik iptal veya tarih degisikliginde geri odeme politikasi uygulanir</li>
            <li>Fiyatlar organisers tarafindan belirlenir; platform ucret degisikligi yapma hakkini sakli tutar</li>
          </ul>
        </section>

        <section>
          <h2>4. Kullanicinin yukumlulukleri</h2>
          <p>Platformu kullanirken asagidaki kurallara uymakla yukumlusunuz:</p>
          <ul>
            <li>Platformu yasadisi amaclara kullanmamak</li>
            <li>Diger kullanicilara zarar verici, taciz edici veya tehdit icerikli davranista bulunmamak</li>
            <li>Platformun guvenlik ozelliklerini atlatmaya calismamak</li>
            <li>Sahte veya yaniltici bilgi vermemek</li>
            <li>Automasyon veya bot ile erisim yapmamak</li>
          </ul>
        </section>

        <section>
          <h2>5. Fikri mulkiyet</h2>
          <p>
            Platformdaki tum icerikler (metin, grafik, logo, yazilim) Event Platform veya lisans
            verenlerinin fikri mulkiyetidir. Izinsiz kopyalanamaz, dagitilamaz veya kullanilamaz.
          </p>
        </section>

        <section>
          <h2>6. Sorumluluk sinirlamasi</h2>
          <p>
            Event Platform, platformda yer alan etkinliklerin kalitesi, guvenligi veya uygunlugu
            hakkinda hicbir garanti vermez. Etkinlik organizatorleri kendi etkinlikleri icin
            sorumludur.
          </p>
        </section>

        <section>
          <h2>7. Sozlesmenin feshi</h2>
          <p>
            Event Platform, kullanim sartlarini ihlal eden hesaplari onceden haberdar etmeksizin
            askiya alma veya sonlandirma hakkini sakli tutar. Hesabinizi silmek icin
            destek@eventplatform.com adresinden bizimle iletisime gecebilirsiniz.
          </p>
        </section>

        <section>
          <h2>8. Degisiklikler</h2>
          <p>
            Bu sartlarda yapilacak degisiklikler platformda yayinlanarak yururluge girecektir.
            Onemli degisiklikler e-posta ile bildirilecektir.
          </p>
        </section>

        <section>
          <h2>9. Gecerli hukuk</h2>
          <p>
            Bu sozlesme Turk hukukuna tabidir. Ugrasmazlik durumunda Istanbul Mahkemeleri ve
            Icra Daireleri yetkilidir.
          </p>
        </section>
      </div>
    </div>
  );
}
