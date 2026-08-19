import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Gizlilik Politikasi",
  description: "Event Platform gizlilik politikasi ve KVKK uyumluluk bilgileri.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <nav className="mb-8 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/" className="hover:text-blue-600">Ana Sayfa</Link>
        <span className="mx-2">/</span>
        <span>Gizlilik Politikasi</span>
      </nav>

      <h1 className="mb-6 text-3xl font-bold">Gizlilik Politikasi</h1>
      <p className="mb-4 text-sm text-gray-500">Son guncelleme: 19 Agustos 2026</p>

      <div className="prose dark:prose-invert max-w-none space-y-6">
        <section>
          <h2>1. Sorumlu taraf</h2>
          <p>
            Bu gizlilik politikasi, Event Platform tarafindan isletilen web sitesi ve ilgili hizmetler
            icin gecerlidir. Veri sorumlusu olarak iletisim bilgilerimiz:
          </p>
          <p>
            <strong>Event Platform</strong><br />
            E-posta: destek@eventplatform.com
          </p>
        </section>

        <section>
          <h2>2. Toplanan veriler</h2>
          <p>Hizmetlerimizi sunmak icin asagidaki kisisel verileri topluyoruz:</p>
          <ul>
            <li><strong>Kimlik verileri:</strong> Ad, soyad, e-posta adresi, telefon numarasi</li>
            <li><strong>Hesap verileri:</strong> Sifre (hash'lenmis), hesap turu (musteri/organizator), e-posta dogrulama durumu</li>
            <li><strong>Islem verileri:</strong> Siparis gecmisi, bilet satin alma bilgileri, odeme yontemi</li>
            <li><strong>Teknik veriler:</strong> IP adresi, tarayici bilgisi, cihaz bilgisi, oturum bilgileri</li>
            <li><strong>Cookie verileri:</strong> Oturum tokenlari, tercih bilgileri</li>
          </ul>
        </section>

        <section>
          <h2>3. Verilerin amaci</h2>
          <p>Kisisel verileriniz asagidaki amaclar icin kullanilmaktadir:</p>
          <ul>
            <li>Hesap olusturma ve yonetimi</li>
            <li>Bilet satin alma islemlerinin gerceklestirilmesi</li>
            <li>E-posta bildirimleri gonderilmesi (siparis onayi, etkinlik guncelleme)</li>
            <li>Musteri hizmetleri ve destek saglamasi</li>
            <li>Dolandiricilik onleme ve guvenlik</li>
            <li>Yasal yukumluluklerin yerine getirilmesi</li>
          </ul>
        </section>

        <section>
          <h2>4. Hukuki dayanak</h2>
          <p>Veri isleme faaliyetlerimiz asagidaki hukuki dayanaklara dayanmaktadir:</p>
          <ul>
            <li><strong>Sozlesmenin ifasi (KVKK m.5/1-c):</strong> Hesap olusturma ve bilet satin alma sozlesmelerinin ifasi</li>
            <li><strong>Acik riza (KVKK m.5/1-a):</strong> Pazarlama iletisimi ve cookie kullanimi icin</li>
            <li><strong>Hukuki yukumluluk (KVKK m.5/1-ç):</strong> Fatura ve muhasebe kayitlari icin</li>
            <li><strong>Meşru menfaat (KVKK m.5/1-f):</strong> Dolandiricilik onleme ve hizmet iyilestirmesi icin</li>
          </ul>
        </section>

        <section>
          <h2>5. Veri saklama</h2>
          <p>Kisisel verileriniz, amaclari icin gerekli olan sure boyunca saklanmaktadir:</p>
          <ul>
            <li><strong>Hesap verileri:</strong> Hesap silinmesine kadar veya son giristen itibaren 3 yil</li>
            <li><strong>Siparis verileri:</strong> Islemden itibaren 10 yil (muhasebe yukuumlulugu)</li>
            <li><strong>Oturum verileri:</strong> Son kullanimdan itibaren 30 gun</li>
            <li><strong>Cookie verileri:</strong> Maksimum 13 ay</li>
          </ul>
        </section>

        <section>
          <h2>6. Haklariniz (KVKK m.11)</h2>
          <p>Kanunun ilgili kisminin hususi olarak isledigi verilerin islenmemesini talep etme hakki sakli kalinmak sartiyla, kisisel veri sahibi olarak asagidaki haklara sahipsiniz:</p>
          <ul>
            <li>Kisisel verilerinizin islenip islenmedigini ogrenme</li>
            <li>Kisisel verileriniz hakkinda bilgi talep etme</li>
            <li>Kisisel verilerinizin amaclina uygun kullanilip kullanilmadigini ogrenme</li>
            <li>Yurt icinde veya yurt disinda kisisel verilerinizin aktarildigi tespit etme</li>
            <li>Kisisel verilerinizin eksik veya hatali islenmis olmasi halinde duzeltme talep etme</li>
            <li>Kisisel verilerinizin silinmesini veya yok edilmesini talep etme</li>
          </ul>
          <p>
            Haklarinizi kullanmak icin <a href="mailto:destek@eventplatform.com">destek@eventplatform.com</a> 
            uzerinden bizimle iletisime gecebilirsiniz. Talepleriniz en gec 30 gun icinde yanitlanacaktir.
          </p>
        </section>

        <section>
          <h2>7. Veri guvenligi</h2>
          <p>
            Kisisel verilerinizin guvenligi icin teknik ve idari onlemler alinmaktadir. Erişim denetimleri,
            sifreleme, guvenli veri aktarimi protokolleri (TLS/SSL) ve duzenli guvenlik denetimleri uygulanmaktadir.
          </p>
        </section>

        <section>
          <h2>8. Hakkinda soru?</h2>
          <p>
            Gizlilik politikamiz hakkinda sorulariniz icin{" "}
            <a href="mailto:destek@eventplatform.com">destek@eventplatform.com</a> adresinden bizimle
            iletisime gecebilirsiniz.
          </p>
        </section>
      </div>
    </div>
  );
}
