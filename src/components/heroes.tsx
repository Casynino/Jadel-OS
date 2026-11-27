import Image from "next/image";
import { Label } from "./Label";

/** Inner-page hero. A real photo when we have one, otherwise a calm brand surface. */
function Hero({ tone, eyebrow, title, text, image, imageAlt, children }: {
  tone: "academy" | "shop" | "jadel"; eyebrow: string; title: React.ReactNode; text?: string; image?: string; imageAlt?: string; children?: React.ReactNode;
}) {
  const bg = tone === "academy" ? "bg-ac-deep" : tone === "shop" ? "bg-sr-navy" : "bg-ink";
  if (!image) {
    // No photo: a slim page title on the scene, never an empty banner.
    return (
      <section className="container-x pb-4 pt-10 text-white sm:pt-14">
        <Label tone={tone} dark>{eyebrow}</Label>
        <h1 className="ac-display mt-3 max-w-4xl text-[2.75rem] sm:text-6xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-base text-white/75 sm:text-lg">{text}</p>}
        {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
      </section>
    );
  }
  return (
    <section className="container-x pt-3 sm:pt-5">
      <div className={`relative isolate overflow-hidden rounded-[20px] text-white ${bg}`}>
        {image && (
          <>
            <Image src={image} alt={imageAlt ?? ""} fill priority sizes="(min-width:1280px) 1240px, 100vw" className="-z-10 object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/55 to-black/10" />
          </>
        )}
        <div className={`px-6 sm:px-10 lg:px-14 ${image ? "py-16 sm:py-24 lg:py-28" : "py-12 sm:py-16"}`}>
          <Label tone={tone} dark>{eyebrow}</Label>
          <h1 className="ac-display mt-4 max-w-3xl text-[2.75rem] sm:text-6xl lg:text-7xl">{title}</h1>
          {text && <p className="mt-5 max-w-2xl text-base text-white/80 sm:text-lg">{text}</p>}
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
        </div>
      </div>
    </section>
  );
}

export const AcademyHero = (p: Omit<Parameters<typeof Hero>[0], "tone">) => <Hero tone="academy" {...p} />;
export const ShowroomHero = (p: Omit<Parameters<typeof Hero>[0], "tone">) => <Hero tone="shop" {...p} />;
export const JadelHero = (p: { eyebrow: string; title: string; text?: string; image?: string; imageAlt?: string }) => <Hero tone="jadel" {...p} />;
