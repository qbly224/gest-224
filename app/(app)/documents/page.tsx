import { exigerCoffre } from "@/lib/coffre/acces";
import { ListeDocuments } from "@/components/coffre/liste";

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categorie?: string }>;
}) {
  const { q, categorie } = await searchParams;
  const acces = await exigerCoffre("organisation");
  return <ListeDocuments acces={acces} recherche={q} categorie={categorie} />;
}
