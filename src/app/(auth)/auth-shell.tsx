import Image from "next/image";
import { LogoMark, Wordmark } from "@/components/logo";
import { HERO_PHOTO } from "@/lib/photos";

/**
 * Sign-in frame. Wide screens: photo panel on the left, form panel on the right.
 * Phones: the photo becomes a header above the form.
 */
export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-dvh md:grid-cols-[1.1fr_1fr]">
      {/* Left: photo */}
      <aside className="relative h-60 overflow-hidden md:sticky md:top-0 md:h-dvh">
        <div className="absolute inset-0 bg-black">
          <Image
            src={HERO_PHOTO.src}
            alt={HERO_PHOTO.alt}
            fill
            priority
            sizes="(min-width: 768px) 55vw, 100vw"
            className="object-cover object-[center_18%] md:object-center"
          />
        </div>
        {/* Phone: fade into the page. Wide: darken the bottom for the tagline. */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/10 to-bg md:hidden" />
        <div className="absolute inset-0 hidden bg-gradient-to-t from-black/80 via-black/20 to-black/30 md:block" />

        <div className="absolute left-5 top-[max(1.25rem,env(safe-area-inset-top))] flex items-center gap-2.5 md:left-10 md:top-10">
          <LogoMark size={36} />
          <Wordmark onPhoto className="text-xl text-white drop-shadow" />
        </div>

        <div className="absolute inset-x-10 bottom-12 hidden max-w-md text-white md:block">
          <p className="text-[34px] font-semibold leading-[1.1] tracking-tight">
            Same day next week,
            <br />
            one more rep.
          </p>
          <p className="mt-3 text-[15px] text-white/75">
            Plan Monday to Sunday, log every set, and see exactly what to beat.
          </p>
        </div>

        <a
          href={HERO_PHOTO.creditUrl}
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-2 right-3 text-[10px] text-muted md:bottom-4 md:right-5 md:text-white/60"
        >
          Photo: {HERO_PHOTO.author} / Unsplash
        </a>
      </aside>

      {/* Right: form */}
      <section className="flex flex-col px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5 md:items-center md:justify-center md:px-10 md:py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 hidden items-center gap-2.5 md:flex">
            <LogoMark size={40} />
            <Wordmark className="text-2xl" />
          </div>
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight">{title}</h1>
          <p className="mt-1.5 text-[15px] text-muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </section>
    </main>
  );
}
