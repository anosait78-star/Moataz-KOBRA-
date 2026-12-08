import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { InstallGuide } from "@/components/marketing/install-guide";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: `تثبيت التطبيق — ${BRAND.nameAr}`,
  description: "ثبّت تطبيق معتز كوبرا على أندرويد من Chrome، أو على الآيفون من Safari.",
};

export default function InstallPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <InstallGuide />
      </main>
      <SiteFooter />
    </div>
  );
}
