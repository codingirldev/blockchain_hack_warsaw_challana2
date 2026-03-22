"use client";

import { CookieConsent } from "@/components/cookie-consent";
import { SiteHeader } from "@/components/site-header";
import { WalletProvider } from "@/contexts/wallet-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WalletProvider>
      <SiteHeader />
      {children}
      <CookieConsent />
    </WalletProvider>
  );
}
