"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STORAGE_KEY = "challenge_cookie_consent_v1";

export function CookieConsent() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      if (typeof window === "undefined") return;
      if (!window.localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  const accept = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, new Date().toISOString());
    } catch {
      /* ignore */
    }
    setVisible(false);
  };

  if (!mounted || !visible) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[90] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 sm:px-6"
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-desc"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-white/[0.1] bg-zinc-950/95 px-4 py-4 shadow-[0_-8px_40px_rgba(0,0,0,0.75),0_0_0_1px_rgba(255,215,0,0.08)] backdrop-blur-xl sm:flex sm:items-center sm:gap-6 sm:px-6 sm:py-5">
        <div className="min-w-0 flex-1">
          <p
            id="cookie-consent-title"
            className="font-display text-sm font-bold text-white sm:text-base"
          >
            Cookies &amp; privacy
          </p>
          <p
            id="cookie-consent-desc"
            className="mt-2 text-xs leading-relaxed text-white/60 sm:text-sm"
          >
            We use cookies and local storage to run the app (e.g. wallet session, saved
            challenges). By continuing you agree to our use of these technologies as
            described in the{" "}
            <Link
              href="/#privacy-policy"
              className="font-medium text-lemon/90 underline-offset-2 hover:text-lemon hover:underline"
            >
              privacy notice
            </Link>
            .
          </p>
        </div>
        <div className="mt-4 flex shrink-0 flex-col gap-2 sm:mt-0 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={accept}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-lemon px-5 text-sm font-bold text-black shadow-[0_0_0_1px_rgba(255,215,0,0.25)] transition-colors hover:bg-[#ffe44d] active:scale-[0.99]"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
