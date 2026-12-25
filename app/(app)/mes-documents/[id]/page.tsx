import { exigerCoffre } from "@/lib/coffre/acces";
import { FicheDocument } from "@/components/coffre/fiche";

export default async function MesDocumentsDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const acces = await exigerCoffre("personnel");
  return <FicheDocument acces={acces} documentId={id} />;
}
