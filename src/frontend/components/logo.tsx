import Image from "next/image";
import Link from "next/link";

/** Official iFoot logo, extracted from the client's printed logo (aspect 632:191). */
export function Logo({ light = false, className = "h-9 w-auto", link = true }: { light?: boolean; className?: string; link?: boolean }) {
  const img = (
    <Image src={light ? "/brand/logo-light.png" : "/brand/logo.png"} alt="iFoot" width={632} height={191} priority className={className} />
  );
  return link ? (
    <Link href="/" aria-label="iFoot home" className="inline-flex">
      {img}
    </Link>
  ) : (
    img
  );
}
