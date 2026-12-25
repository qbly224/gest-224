import { exigerCoffre } from "@/lib/coffre/acces";
import { ListeDocuments } from "@/components/coffre/liste";

export default async function MesDocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categorie?: string }>;
}) {
  const { q, categorie } = await searchParams;
  const acces = await exigerCoffre("personnel");
  return <ListeDocuments acces={acces} recherche={q} categorie={categorie} />;
}
