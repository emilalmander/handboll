import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { requireProfile } from "@/lib/auth";
import { CustomSituationForm } from "../custom-form";

export const metadata: Metadata = { title: "Egen situation" };

export default async function NewCustomSituationPage() {
  await requireProfile();
  return (
    <>
      <PageHeader
        back={{ href: "/situationer?flik=egna", label: "Situationer" }}
        crumb="Ny egen situation"
        eyebrow="Egen situation"
        title="Formulera din situation"
        subtitle="Du känner ditt spel bäst. Beskriv en situation du vill utveckla."
      />
      <CustomSituationForm />
    </>
  );
}
