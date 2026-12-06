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
        title="Ny medspelare"
      />
      <TeammateForm />
    </>
  );
}
