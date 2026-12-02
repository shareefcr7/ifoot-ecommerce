import Link from "next/link";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { Logo } from "@/frontend/components/logo";
import { WhatsAppIcon } from "@/frontend/components/whatsapp-icon";
import { brand, formatPhone } from "@/lib/config";
import { getCategories } from "@/backend/services/catalog";

export async function SiteFooter() {
  // from the database, so a category added in Admin (e.g. Flats) appears here automatically
  const categories = await getCategories();

  return (
    <footer className="mt-24 bg-ink text-ivory/75">
      {/* WhatsApp ordering call-out */}
      <div className="bg-maroon">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div>
            <p className="caps text-[10px] text-champagne">Order the easy way</p>
            <p className="display mt-2 text-4xl text-ivory md:text-5xl">
              Choose your pair. <em className="text-champagne">Order on WhatsApp.</em>
            </p>
          </div>
          <a href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-light shrink-0">
            <WhatsAppIcon className="size-4" /> Chat with iFoot
          </a>
        </div>
      </div>

      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
        <div className="space-y-5">
          <Logo light className="h-10 w-auto" />
          <p className="font-serif text-xl text-ivory italic">{brand.tagline}</p>
          <p className="max-w-xs text-sm leading-relaxed">
            Handmade shoes and wedding chappals by {brand.company}, crafted in {brand.base} since {brand.founded}.
          </p>
        </div>

        <FooterCol title="Shop">
          {categories.map((c) => (
            <li key={c.slug}>
              <FooterLink href={`/collections/${c.slug}`}>{c.name}</FooterLink>
            </li>
          ))}
          <li>
            <FooterLink href="/shop?flag=new">New Arrivals</FooterLink>
          </li>
        </FooterCol>

        <FooterCol title="iFoot">
          <li><FooterLink href="/about">About Us</FooterLink></li>
          <li><FooterLink href="/contact">Contact</FooterLink></li>
          <li><FooterLink href="/wishlist">Wishlist</FooterLink></li>
          <li><FooterLink href="/policies/shipping">Shipping Policy</FooterLink></li>
          <li><FooterLink href="/policies/returns">Return Policy</FooterLink></li>
          <li><FooterLink href="/policies/privacy">Privacy Policy</FooterLink></li>
          {brand.instagram && (
            <li>
              <a href={brand.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-ivory">
                Instagram <ArrowUpRight className="size-3.5" />
              </a>
            </li>
          )}
        </FooterCol>

        <FooterCol title="Contact">
          {brand.contacts.map((c) => (
            <li key={c.phone}>
              <a href={`tel:+91${c.phone}`} className="flex items-center gap-2 hover:text-ivory">
                <Phone className="size-4 text-crimson" /> {c.name}: {formatPhone(c.phone)}
              </a>
            </li>
          ))}
          <li>
            <a href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-ivory">
              <WhatsAppIcon className="size-4 text-[#3cc46d]" /> WhatsApp us
            </a>
          </li>
          <li className="flex gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-crimson" />
            <address className="not-italic">{brand.address.join(", ")}</address>
          </li>
        </FooterCol>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs sm:flex-row sm:justify-between">
          <p>© {brand.founded}–present {brand.name}, a unit of {brand.company}.</p>
          <p>Handmade in Kerala, India</p>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="transition-colors hover:text-ivory">
      {children}
    </Link>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="caps mb-5 text-[10px] text-ivory">{title}</h2>
      <ul className="space-y-3 text-sm">{children}</ul>
    </div>
  );
}
