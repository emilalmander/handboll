import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Om dina data" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-xl px-5 pb-16 pt-8">
      <Link href="/" aria-label="Till startsidan">
        <Logo />
      </Link>
      <h1 className="mt-10 font-display text-4xl font-extrabold uppercase">Om dina data</h1>
      <p className="mt-3 text-muted">
        Här beskriver vi i klartext vilka uppgifter GAMEPLAN sparar, varför och vem som kan se dem.
      </p>

      <div className="mt-8 grid gap-6 text-[15px] leading-relaxed">
        <section>
          <h2 className="font-display text-xl font-bold uppercase">Det här sparar vi</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
            <li>Din e-postadress och ett krypterat lösenord, för att du ska kunna logga in.</li>
            <li>Namn eller smeknamn, födelseår, spelhand och positioner – för att anpassa innehållet.</li>
            <li>Det du själv skriver: spelidentitet, fokusområden, veckoplaner, träningar, matchplaner och reflektioner.</li>
            <li>
              Dina samarbeten: de medspelare du själv lägger till (nummer och/eller förnamn räcker) och hur samarbetena
              har gått. Medspelarna får inga konton och ser inte det du skriver.
            </li>
          </ul>
          <p className="mt-2 text-muted">
            Vi frågar bara efter det som behövs. Vi sparar födelseår, inte fullständigt födelsedatum.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold uppercase">Vem kan se det?</h2>
          <p className="mt-2 text-muted">
            Bara du. Dina anteckningar och reflektioner är privata som standard. Det säkerställs i databasens
            behörighetsregler – inte bara genom att gömma saker i appen.
          </p>
          <p className="mt-2 text-muted">
            Går du med i ett lag (Profil → Mina lag) väljer du själv vad tränaren får se: din aktivitet (antal
            träningar och matcher), rubrikerna på dina fokus och/eller dina samarbeten. Du kan ändra valen eller
            lämna laget när som helst – då ser tränaren ingenting längre. Reflektioner, anteckningar, utvärderingar,
            din spelidentitet, styrkor och begränsningar delas aldrig. Andra spelare i laget ser inte vad du delar.
          </p>
          <p className="mt-2 text-muted">
            Ber du om återkoppling ser tränaren din fråga och kan svara. Frågan och svaret sparas så att ni båda kan
            se dem igen, tills du lämnar laget eller raderar ditt konto.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold uppercase">Du bestämmer</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
            <li>Du kan när som helst ladda ner all din data som en fil.</li>
            <li>Du kan när som helst radera ditt konto. Då raderas all din data.</li>
          </ul>
          <p className="mt-2 text-muted">Båda finns under Profil i appen.</p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold uppercase">Är du under 16?</h2>
          <p className="mt-2 text-muted">
            Prata gärna med en vårdnadshavare om appen innan du skapar ett konto, och visa gärna den här sidan.
          </p>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">
          <p>
            <span className="font-semibold text-text">Observera:</span> Den här texten är en beskrivning av hur
            appen fungerar tekniskt. Den ersätter inte en juridiskt granskad integritetspolicy. Den som driftsätter
            GAMEPLAN ansvarar för att komplettera med personuppgiftsansvarig, rättslig grund, lagringstider och
            kontaktuppgifter.
          </p>
        </section>
      </div>
    </main>
  );
}
