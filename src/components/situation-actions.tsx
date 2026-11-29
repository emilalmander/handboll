import { addSituationToWeek, quickStartTraining } from "@/lib/actions/activity";
import { ReflectiveTextarea } from "./reflective-textarea";
import { SubmitButton } from "./submit-button";
import { ButtonLink, Card } from "./ui";

/**
 * "Mitt fokus i situationen" + vad spelaren vill göra med situationen:
 * använda på dagens träning, lägga i veckans fokus eller göra till
 * långsiktigt fokus.
 */
export function SituationActions({
  title,
  slug,
  customId,
  area,
  defaultFocus,
  focusHref,
  chooseForFocus,
}: {
  title: string;
  slug?: string;
  customId?: string;
  area: string;
  defaultFocus?: string | null;
  focusHref: string;
  chooseForFocus?: boolean;
}) {
  return (
    <Card className="!border-lime/30">
      <h2 className="font-display text-xl font-bold uppercase">Mitt fokus</h2>
      <p className="mt-1 text-sm text-muted">Hur vill du agera i den här situationen? Formulera det med egna ord.</p>
      <form className="mt-4 grid gap-4">
        <input type="hidden" name="title" value={title} />
        <input type="hidden" name="focus_title" value={title} />
        {slug && <input type="hidden" name="situation_slug" value={slug} />}
        {customId && <input type="hidden" name="custom_situation_id" value={customId} />}
        <ReflectiveTextarea
          name="intention"
          prompt="focus-how"
          area={area}
          defaultValue={defaultFocus}
          placeholder="När … vill jag …"
          rows={3}
        />
        {chooseForFocus ? (
          <ButtonLink href={focusHref} size="lg">
            Utgå från den här situationen
          </ButtonLink>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <SubmitButton formAction={quickStartTraining} pendingText="Startar…">
              Använd på träningen idag
            </SubmitButton>
            <SubmitButton formAction={addSituationToWeek} variant="secondary" pendingText="Lägger till…">
              Lägg i veckans fokus
            </SubmitButton>
            <ButtonLink href={focusHref} variant="ghost" className="sm:col-span-2 lg:col-span-1">
              Gör till långsiktigt fokus →
            </ButtonLink>
          </div>
        )}
      </form>
    </Card>
  );
}
