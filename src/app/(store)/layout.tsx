import { Suspense } from "react";
import { Motion } from "@/frontend/components/motion";
import { SiteFooter } from "@/frontend/components/site-footer";
import { SiteHeader } from "@/frontend/components/site-header";
import { StoreProvider } from "@/frontend/components/store-provider";
import { WhatsAppIcon } from "@/frontend/components/whatsapp-icon";
import { brand } from "@/lib/config";

export default function StoreLayout({ children }: LayoutProps<"/">) {
  return (
    <StoreProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-ivory">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <a
        href={`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent("Hello iFoot Team! I have a question.")}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with iFoot on WhatsApp"
        className="fixed right-4 bottom-4 z-30 grid size-14 place-items-center rounded-full bg-[#1f8f4e] text-white shadow-lg shadow-ink/20 transition hover:scale-105 md:right-6 md:bottom-6"
      >
        <WhatsAppIcon className="size-7" />
      </a>
      <Suspense>
        <Motion />
      </Suspense>
    </StoreProvider>
  );
}
