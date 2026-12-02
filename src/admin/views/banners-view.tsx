import { ArrowDown, ArrowUp, Eye, EyeOff } from "lucide-react";
import { requireAdmin } from "@/backend/auth/session";
import { mongo, toEntity } from "@/backend/db/mongo";
import { deleteBanner, moveBanner, toggleBanner } from "@/backend/actions/admin";
import { ConfirmDelete } from "@/admin/components/confirm-delete";
import { BannerForm } from "@/admin/components/banner-form";

export async function BannersView() {
  await requireAdmin();
  const banners = (await (await mongo()).heroBanners.find().sort({ sortOrder: 1, createdAt: 1 }).toArray()).map(toEntity);
  const icon = "grid size-9 place-items-center border border-line hover:border-ink disabled:opacity-30";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="display text-5xl">Hero banners</h1>
        <p className="mt-2 text-sm text-muted">
          Slides for the homepage hero. Desktop <strong className="text-champagne">1200 × 1500 px</strong>, mobile{" "}
          <strong className="text-champagne">1080 × 1350 px</strong> (both 4:5 portrait), JPG/PNG/WebP/AVIF under 5 MB. Keep the footwear centred so nothing is cropped.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="label">Add banner</h2>
        <BannerForm nextOrder={banners.length} />
      </section>

      <section className="space-y-4">
        <h2 className="label">Slides ({banners.length})</h2>
        {banners.length === 0 && <p className="card bg-ivory p-8 text-center text-sm text-muted">No banners yet.</p>}
        {banners.map((b, i) => (
          <div key={`${b.id}-${b.sortOrder}-${b.active}`} className="card bg-ivory">
            <div className="flex flex-wrap items-center gap-4 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- banner URLs may be any host */}
              <img src={b.desktopImage} alt="" className="aspect-[4/5] w-14 shrink-0 bg-cream object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{b.title}</p>
                <p className="truncate text-xs text-muted">{b.href || "No link"} · order {b.sortOrder}</p>
              </div>
              <span className={`px-2 py-0.5 text-[10px] tracking-wider uppercase ${b.active ? "bg-champagne text-[#171313]" : "bg-line text-muted"}`}>
                {b.active ? "Active" : "Hidden"}
              </span>
              <div className="flex gap-1">
                <form action={moveBanner}>
                  <input type="hidden" name="id" value={b.id} />
                  <input type="hidden" name="dir" value="up" />
                  <button className={icon} disabled={i === 0} aria-label={`Move ${b.title} up`}><ArrowUp className="size-4" /></button>
                </form>
                <form action={moveBanner}>
                  <input type="hidden" name="id" value={b.id} />
                  <input type="hidden" name="dir" value="down" />
                  <button className={icon} disabled={i === banners.length - 1} aria-label={`Move ${b.title} down`}><ArrowDown className="size-4" /></button>
                </form>
                <form action={toggleBanner}>
                  <input type="hidden" name="id" value={b.id} />
                  <button className={icon} aria-label={b.active ? `Hide ${b.title}` : `Show ${b.title}`}>
                    {b.active ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </form>
                <ConfirmDelete id={b.id} label={b.title} action={deleteBanner} />
              </div>
            </div>
            <details className="border-t border-line">
              <summary className="cursor-pointer px-4 py-3 text-xs tracking-wider text-champagne uppercase">Edit banner</summary>
              <div className="p-4 pt-0">
                <BannerForm banner={b} />
              </div>
            </details>
          </div>
        ))}
      </section>
    </div>
  );
}
