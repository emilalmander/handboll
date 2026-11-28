import Link from "next/link";
import { Suspense } from "react";
import { DeletedNotice } from "@/components/deleted-notice";
import { Logo } from "@/components/logo";
import { ButtonLink } from "@/components/ui";

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col px-5 pb-10 pt-8">
      <Logo />
      <Suspense>
        <DeletedNotice />
      </Suspense>

      <section className="mt-16 flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lime">Individuell utveckling i handboll</p>
        <h1 className="mt-3 font-display text-[56px] font-extrabold uppercase leading-[0.9] tracking-tight">
          Ditt spel.
          <br />
          Din plan.
        </h1>
        <p className="mt-5 max-w-md text-[17px] leading-relaxed text-muted">
          GAMEPLAN hjälper dig att förstå ditt eget spel, utveckla dina styrkor och bli mer medveten i dina beslut –
          på träning och i match.
        </p>

        <blockquote className="mt-8 border-l-2 border-lime pl-4 text-[15px] italic leading-relaxed text-text/90">
          ”Jag kan inte alltid styra vad vi tränar på, men jag kan alltid styra vad jag väljer att utveckla i
          träningen.”
        </blockquote>

        <ul className="mt-10 grid gap-3">
          {[
            ["Utveckla det du är bra på", "Börja i dina styrkor."],
            ["Upptäck vad du kan bli bättre på", "Hitta nya möjligheter i ditt spel."],
            ["Bygg bort det som begränsar dig", "Ta itu med det som håller dig tillbaka."],
          ].map(([title, text], i) => (
            <li key={title} className="flex items-start gap-4 rounded-2xl border border-line bg-surface/70 p-4">
              <span className="font-display text-2xl font-extrabold text-lime">{i + 1}</span>
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="text-sm text-muted">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 grid gap-3">
        <ButtonLink href="/skapa-konto" size="lg">
          Skapa konto
        </ButtonLink>
        <ButtonLink href="/logga-in" size="lg" variant="secondary">
          Logga in
        </ButtonLink>
        <p className="mt-2 text-center text-sm text-muted">
          Dina reflektioner är privata.{" "}
          <Link href="/om-dina-data" className="text-text underline underline-offset-4">
            Så hanteras dina uppgifter
          </Link>
        </p>
      </div>
    </main>
  );
}
