import Image from "next/image";

export function AcademyHero({ eyebrow, title, text, image, imageAlt, children }: {
  eyebrow: string; title: React.ReactNode; text?: string; image?: string; imageAlt?: string; children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-ac-deep text-white">
      {image && (
        <>
          <Image src={image} alt={imageAlt ?? ""} fill priority sizes="100vw" className="-z-10 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ac-deep via-ac-deep/85 to-ac-deep/40" />
        </>
      )}
      {!image && <div className="ac-stripe absolute inset-0 -z-10" />}
      <div className="container-x py-16 sm:py-20 lg:py-28">
        <p className="ac-display text-lg text-ac-yellow">{eyebrow}</p>
        <h1 className="ac-display mt-2 max-w-3xl text-5xl sm:text-6xl lg:text-7xl">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-lg text-white/85">{text}</p>}
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}

export function ShowroomHero({ eyebrow, title, text, children }: { eyebrow: string; title: React.ReactNode; text?: string; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-sr-mist text-sr-navy">
      <div aria-hidden className="absolute right-0 top-0 hidden h-full w-1/3 md:block">
        <div className="absolute inset-y-0 right-[22%] w-10 -skew-x-12 bg-sr-red" />
        <div className="absolute inset-y-0 right-[10%] w-10 -skew-x-12 bg-sr-blue" />
        <div className="absolute inset-y-0 -right-[2%] w-10 -skew-x-12 bg-sr-navy" />
      </div>
      <div className="container-x relative py-16 sm:py-20 lg:py-24">
        <p className="text-sm font-semibold text-sr-red">{eyebrow}</p>
        <h1 className="sr-display mt-2 max-w-2xl text-4xl sm:text-5xl lg:text-6xl">{title}</h1>
        {text && <p className="mt-5 max-w-xl text-lg text-sr-navy/75">{text}</p>}
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}

export function JadelHero({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <section className="border-b border-line bg-white">
      <div className="container-x py-16 sm:py-20">
        <p className="text-sm font-semibold text-muted">{eyebrow}</p>
        <h1 className="mt-2 max-w-3xl text-4xl font-extrabold tracking-[-0.035em] sm:text-6xl">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-lg text-ink/75">{text}</p>}
      </div>
    </section>
  );
}
