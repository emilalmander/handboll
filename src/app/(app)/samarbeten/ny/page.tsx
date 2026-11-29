import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { requireProfile } from "@/lib/auth";
import { TeammateForm } from "../teammate-form";

export const metadata: Metadata = { title: "Ny medspelare" };

export default async function NewTeammatePage() {
  await requireProfile();
  return (
    <>
      <PageHeader
        back={{ href: "/samarbeten", label: "Samarbeten" }}
        crumb="Ny medspelare"
        eyebrow="Samarbeten"
        title="Ny medspelare"
        subtitle="Vem vill du bygga samarbeten med? Lägg till de samarbeten ni har eller vill testa."
      />
      <TeammateForm />
    </>
  );
}
