"use client";

import { useState, useEffect } from "react";
import { Button } from "@repo/ui";

interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

const COOKIE_KEY = "cookie_consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_KEY);
    if (!consent) {
      setVisible(true);
    }
  }, []);

  const save = (prefs: CookiePreferences) => {
    localStorage.setItem(COOKIE_KEY, JSON.stringify(prefs));
    setVisible(false);
  };

  const acceptAll = () => {
    save({ necessary: true, analytics: true, marketing: true });
  };

  const acceptSelected = () => {
    save(preferences);
  };

  const rejectAll = () => {
    save({ necessary: true, analytics: false, marketing: false });
  };

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 border-t bg-white p-4 shadow-lg dark:border-gray-800 dark:bg-gray-900"
      role="dialog"
      aria-label="Cookie tercihleri"
    >
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Bu web sitesi, deneyiminizi iyilestirmek icin cookie kullanmaktadir. 
              Daha fazla bilgi icin{" "}
              <a href="/privacy" className="text-blue-600 hover:underline dark:text-blue-400">
                Gizlilik Politikamiza
              </a>{" "}
              bakabilirsiniz.
            </p>
            {showDetails && (
              <div className="mt-3 space-y-2">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked disabled className="rounded" />
                  <span>Gerekli (oturum acma, guvenlik)</span>
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={preferences.analytics}
                    onChange={(e) =>
                      setPreferences((p) => ({ ...p, analytics: e.target.checked }))
                    }
                    className="rounded"
                  />
                  <span>Analitik (site kullanimi olcumu)</span>
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={preferences.marketing}
                    onChange={(e) =>
                      setPreferences((p) => ({ ...p, marketing: e.target.checked }))
                    }
                    className="rounded"
                  />
                  <span>Pazarlama (kisisel reklamlar)</span>
                </label>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!showDetails ? (
              <>
                <Button variant="outline" size="sm" onClick={() => setShowDetails(true)}>
                  Ayarla
                </Button>
                <Button variant="outline" size="sm" onClick={rejectAll}>
                  Reddet
                </Button>
                <Button size="sm" onClick={acceptAll}>
                  Kabul Et
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={rejectAll}>
                  Reddet
                </Button>
                <Button variant="outline" size="sm" onClick={acceptSelected}>
                  Secilenleri Kabul Et
                </Button>
                <Button size="sm" onClick={acceptAll}>
                  Tumunu Kabul Et
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
