import Link from "next/link";
import { ExternalLink, GalleryHorizontal, LayoutDashboard, LogOut, MessageSquareQuote, Package, ShoppingCart, Tags } from "lucide-react";
import { Logo } from "@/frontend/components/logo";
import { logout } from "@/backend/actions/admin";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/banners", label: "Hero banners", icon: GalleryHorizontal },
  { href: "/admin/categories", label: "Collections", icon: Tags },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquareQuote },
];

export function AdminShell({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-dvh bg-cream lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="border-b border-line bg-ivory lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between p-5">
          <Logo light className="h-8 w-auto" link={false} />
          <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] tracking-widest text-ivory uppercase">Admin</span>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-cream">
              <Icon className="size-4 text-crimson" /> {label}
            </Link>
          ))}
          <form action={logout} className="lg:hidden">
            <button className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-cream">
              <LogOut className="size-4" /> Sign out
            </button>
          </form>
        </nav>
        <div className="hidden gap-1 p-3 lg:mt-auto lg:grid">
          <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-cream">
            <ExternalLink className="size-4" /> View store
          </Link>
          <form action={logout}>
            <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-cream">
              <LogOut className="size-4" /> Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 p-5 md:p-10">
        {children}
      </main>
    </div>
  );
}
