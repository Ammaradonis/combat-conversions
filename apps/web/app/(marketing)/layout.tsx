import { SenseiDrawer } from "@/components/chat/SenseiDrawer";
import { MakiwaraBoardMount } from "@/components/marketing/makiwara-mount";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CookieBanner } from "@/components/privacy/cookie-banner";
import { LenisProvider } from "@/components/scroll/lenis-provider";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <LenisProvider>
      <SiteHeader />
      {children}
      <SiteFooter />
      <CookieBanner />
      <MakiwaraBoardMount />
      <SenseiDrawer />
    </LenisProvider>
  );
}
