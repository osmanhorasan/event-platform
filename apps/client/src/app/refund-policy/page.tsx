import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Iade Politikasi",
  description: "Event Platform bilet iade ve iptal kosullari.",
};

export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <nav className="mb-8 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/" className="hover:text-blue-600">
          Ana Sayfa
        </Link>
        <span className="mx-2">/</span>
        <span>Iade Politikasi</span>
      </nav>

      <h1 className="mb-6 text-3xl font-bold">Iade Politikasi</h1>
      <p className="mb-4 text-sm text-gray-500">Son guncelleme: 20 Agustos 2026</p>

      <div className="prose dark:prose-invert max-w-none space-y-6">
        <section>
          <h2>1. Genel</h2>
          <p>
            Dijital biletler, etkinlik baslamadan once organizator politikalari cercevesinde
            incelenir. Platform, onaylanan iadeleri admin paneli uzerinden manuel olarak isler.
          </p>
        </section>

        <section>
          <h2>2. Iade talebi</h2>
          <ul>
            <li>Etkinlik iptal edilirse: tam iade (hizmet bedeli dahil veya organizator kosuluna gore)</li>
            <li>Musteri kaynakli iptal: etkinlik baslamadan en az 48 saat once talep edilmelidir</li>
            <li>Etkinlik basladiktan sonra iade yapilmaz</li>
          </ul>
        </section>

        <section>
          <h2>3. Surec</h2>
          <p>
            Iade talepleri destek@eventplatform.com adresine siparis numarasi ile gonderilir.
            Admin onayindan sonra odeme saglayicisi uzerinden iade baslatilir; banka sureci
            3–10 is gunu surebilir.
          </p>
        </section>

        <section>
          <h2>4. Organizator notu</h2>
          <p>
            Dashboard&apos;da siparis detayinda iade durumunu gorebilirsiniz. Platform komisyonu
            (hizmet bedeli) iade kosullarina gore ayri degerlendirilir.
          </p>
        </section>
      </div>
    </div>
  );
}
